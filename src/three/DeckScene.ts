import {
  AmbientLight,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShadowMaterial,
  Shape,
  ShapeGeometry,
  type BufferGeometry,
  type Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import { CSS3DObject, CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { SPRINGS, Spring } from './springs';
import { backTexture, grainTexture } from './textures';

/* ─────────────────────────────────────────────────────────
 * THE DECK, IN 3D
 *
 * One face-up card on top of a face-down pile. World units are CSS pixels
 * at z = 0, so the HTML text layer riding on each card sits at scale 1 when
 * the card is at rest: question text stays crisp.
 *
 *   swipe     the top card follows the finger, lifts, turns; a flick
 *             tosses it off with spin, tumbling to show its back
 *   next      the pile's top card lifts, flips face-up, settles
 *   tap       the top card flips over (follow-up / answer on the back)
 *   back      the last card comes back in from where it left; the
 *             current card flips face-down onto the pile
 *   pass      the card drops, turns over and slides under the deck
 *   deal      a new deck rises in from below, then the top card turns
 * ───────────────────────────────────────────────────────── */

export interface DeckCard {
  id: string;
  ink: string;
  /** Illustration on the back, as SVG markup. */
  art: string | null;
  /** Wild cards are printed in reverse: full ink face. */
  face: 'paper' | 'ink';
  /** Wordmark on the back. */
  label: string;
}

export type Transition = 'init' | 'next' | 'back' | 'pass' | 'redeal' | 'flip' | 'none';

export interface DeckState {
  top: DeckCard | null;
  pile: DeckCard[];
  flipped: boolean;
  transition: Transition;
  /** Which way the last card went (or comes back from). -1 left, 1 right. */
  dir: -1 | 1;
}

export interface Layout {
  vw: number;
  vh: number;
  /** Card rest center, in viewport px. */
  cx: number;
  cy: number;
  /** Card width in px. */
  w: number;
}

const ASPECT = 7.1 / 5;
const RADIUS = 0.056;
const THICK = 0.009;
const FOV = 34;

const TIMING = {
  dealStagger: 70, // ms between cards rising in
  dealFlip: 360, // when the dealt top card turns face-up
  passDrop: 0, // card drops and turns over
  passUnder: 300, // slides behind the deck
  passRise: 560, // rises behind the pile, out of sight
  passGone: 1100,
  faceLinger: 700, // how long a card's text layer outlives its turn on top
  flyMax: 1400, // a thrown card keeps its words this long at most (Deck.tsx keeps them mounted longer)
};

const TUNE = {
  pileZ: -0.36, // × card width, how far back the pile sits
  pileGap: 9, // px between pile cards
  pileRise: 0.075, // × card height the pile peeks above the top card
  lift: 0.48, // × card width a card lifts while it turns over
  drag: { lift: 34, rz: 0.32, ry: 0.42, rx: 0.12, y: 0.7 },
  press: { tilt: 0.2, sink: -8 },
  hover: 0.09,
  commit: { distance: 0.3, velocity: 0.45 },
  toss: { minSpeed: 1.5, spin: 2.6, tumble: 5.2, rise: 320, gravity: -900 },
};

type Role = 'top' | 'pile' | 'leaving';

interface CardObj {
  data: DeckCard;
  group: Group;
  front: Mesh;
  back: Mesh;
  edge: Mesh;
  cssFront: CSS3DObject;
  cssBack: CSS3DObject;
  s: Record<'x' | 'y' | 'z' | 'rx' | 'ry' | 'rz', Spring>;
  role: Role;
  pileIndex: number;
  mode: 'spring' | 'drag' | 'fly';
  fly: { vx: number; vy: number; vz: number; vrx: number; vry: number; vrz: number; t: number };
  faceUntil: number;
  removeAt: number;
  jitter: { x: number; y: number; rz: number };
  exitDir: -1 | 1;
  /** Its back was up when it left the top, so the back's words ride along too. */
  leftFlipped: boolean;
  /** Turning back face-up after a follow-up: keep the back's words until it's round. */
  unflipping: boolean;
}

/** Close enough to rest: radians for turns, px for moves. */
const settleEps = (k: string) => (k.startsWith('r') ? 0.0005 : 0.05);

function hash01(id: string, salt: number) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

function roundedShape(w: number, h: number, r: number) {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function faceGeometry(): BufferGeometry {
  const g = new ShapeGeometry(roundedShape(1, ASPECT, RADIUS), 10);
  const pos = g.attributes.position!;
  const uv = g.attributes.uv!;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) + 0.5, pos.getY(i) / ASPECT + 0.5);
  }
  uv.needsUpdate = true;
  return g;
}

export class DeckScene {
  private renderer: WebGLRenderer;
  private css: CSS3DRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 1, 6000);
  private light: DirectionalLight;
  private backdrop: Mesh;
  private cards = new Map<string, CardObj>();
  private hostsById = new Map<string, { front: HTMLDivElement; back: HTMLDivElement }>();
  private layout: Layout = { vw: 390, vh: 844, cx: 195, cy: 400, w: 340 };
  private raf = 0;
  private last = 0;
  private queue: { at: number; fn: () => void }[] = [];
  private flipped = false;
  private hoverTilt = { x: 0, y: 0 };
  private pressTilt: { x: number; y: number } | null = null;
  private dragging: CardObj | null = null;
  private top: CardObj | null = null;
  private disposed = false;
  private normal = new Vector3();
  private toEye = new Vector3();

  private geo = {
    face: faceGeometry(),
    edge: new ExtrudeGeometry(roundedShape(1, ASPECT, RADIUS), {
      depth: THICK,
      bevelEnabled: false,
      curveSegments: 10,
    }),
  };
  private grain = grainTexture();
  private mats = {
    paper: new MeshStandardMaterial({ color: new Color('#f5eddf'), map: this.grain, roughness: 0.6 }),
    paperEdge: new MeshStandardMaterial({ color: new Color('#d8c8ae'), roughness: 0.85 }),
    hidden: new MeshBasicMaterial({ visible: false }),
    ink: new Map<string, MeshStandardMaterial>(),
    inkEdge: new Map<string, MeshStandardMaterial>(),
    back: new Map<string, MeshStandardMaterial>(),
  };
  private backTextures: Texture[] = [];

  constructor(host: HTMLElement) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.domElement.className = 'deck-canvas';
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(this.renderer.domElement);

    this.css = new CSS3DRenderer();
    this.css.domElement.className = 'deck-css';
    host.appendChild(this.css.domElement);

    // Lamp above and to the left; calibrated so a card at rest prints at its true color.
    this.scene.add(new AmbientLight(0xffffff, 2.35));
    this.light = new DirectionalLight(0xfff7ee, 1.25);
    this.light.castShadow = true;
    this.light.shadow.mapSize.set(1024, 1024);
    this.light.shadow.radius = 9;
    this.light.shadow.bias = -0.0004;
    this.light.shadow.normalBias = 0.6;
    this.scene.add(this.light, this.light.target);

    this.backdrop = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ opacity: 0.3 }));
    this.backdrop.receiveShadow = true;
    this.scene.add(this.backdrop);

    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
  }

  onContextLost: () => void = () => {};

  /* ── Layout ───────────────────────────────────────────── */

  setLayout(l: Layout) {
    this.layout = l;
    const dprCap = Math.min(window.devicePixelRatio || 1, 2);
    const budget = 4.2e6; // pixels; keeps big desktop windows light
    const dpr = Math.min(dprCap, Math.sqrt(budget / Math.max(1, l.vw * l.vh)));
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(l.vw, l.vh, false);
    this.renderer.domElement.style.width = `${l.vw}px`;
    this.renderer.domElement.style.height = `${l.vh}px`;
    this.css.setSize(l.vw, l.vh);

    this.camera.aspect = l.vw / l.vh;
    this.camera.position.set(0, 0, l.vh / 2 / Math.tan((FOV * Math.PI) / 360));
    this.camera.updateProjectionMatrix();

    const r = this.rest();
    const dir = { x: -0.26, y: 0.46, z: 1 };
    const dist = 1800;
    this.light.position.set(r.x + dir.x * dist, r.y + dir.y * dist, dir.z * dist);
    this.light.target.position.set(r.x, r.y, 0);
    const cam = this.light.shadow.camera;
    const span = Math.max(l.vw, l.vh) * 0.9;
    cam.left = -span;
    cam.right = span;
    cam.top = span;
    cam.bottom = -span;
    cam.near = 100;
    cam.far = 4000;
    cam.updateProjectionMatrix();

    this.backdrop.position.set(r.x, r.y, this.pileZ(5) - 12);
    this.backdrop.scale.set(l.vw * 4, l.vh * 4, 1);

    for (const c of this.cards.values()) this.applyScale(c);
    // Cards at rest jump to their new spots; a card mid-move keeps animating
    // there. (Trivia's footer changes height on Reveal and Next, resizing
    // the card in the same frame: snapping would skip the flip and pop the
    // next card face-up under the one being thrown.)
    for (const c of this.cards.values()) if (c.mode === 'spring') this.target(c, this.settled(c));
    this.kick();
  }

  private settled(c: CardObj) {
    return (['x', 'y', 'z', 'rx', 'ry', 'rz'] as const).every((k) => c.s[k].settled(settleEps(k)));
  }

  private rest() {
    const l = this.layout;
    return { x: l.cx - l.vw / 2, y: l.vh / 2 - l.cy };
  }
  private get W() {
    return this.layout.w;
  }
  private get H() {
    return this.layout.w * ASPECT;
  }
  private pileZ(i: number) {
    return TUNE.pileZ * this.W - i * TUNE.pileGap;
  }

  private applyScale(c: CardObj) {
    c.group.scale.setScalar(this.W);
    const inv = 1 / this.W;
    c.cssFront.scale.setScalar(inv);
    c.cssBack.scale.setScalar(inv);
    for (const el of [c.cssFront.element, c.cssBack.element]) {
      el.style.width = `${this.W}px`;
      el.style.height = `${this.H}px`;
    }
  }

  /* ── Text layers ──────────────────────────────────────── */

  /** HTML hosts React renders a card's front and back text into. */
  hosts(id: string) {
    let h = this.hostsById.get(id);
    if (!h) {
      const mk = (side: string) => {
        const el = document.createElement('div');
        el.className = `ov ov-${side}`;
        el.style.width = `${this.W}px`;
        el.style.height = `${this.H}px`;
        return el;
      };
      h = { front: mk('front'), back: mk('back') };
      this.hostsById.set(id, h);
    }
    return h;
  }

  /* ── Materials ────────────────────────────────────────── */

  private inkMat(ink: string) {
    let m = this.mats.ink.get(ink);
    if (!m) {
      m = new MeshStandardMaterial({ color: new Color(ink), map: this.grain, roughness: 0.5 });
      this.mats.ink.set(ink, m);
    }
    return m;
  }
  private inkEdgeMat(ink: string) {
    let m = this.mats.inkEdge.get(ink);
    if (!m) {
      m = new MeshStandardMaterial({ color: new Color(ink).multiplyScalar(0.7), roughness: 0.8 });
      this.mats.inkEdge.set(ink, m);
    }
    return m;
  }
  private backMat(d: DeckCard) {
    const key = `${d.ink}|${d.label}|${d.art ? d.art.length : 0}|${d.art?.slice(-64)}`;
    let m = this.mats.back.get(key);
    if (!m) {
      const t = backTexture(d.ink, d.art, d.label);
      this.backTextures.push(t);
      m = new MeshStandardMaterial({ map: t, roughness: 0.52 });
      this.mats.back.set(key, m);
    }
    return m;
  }

  /* ── Cards ────────────────────────────────────────────── */

  private create(d: DeckCard): CardObj {
    const group = new Group();
    const front = new Mesh(this.geo.face, d.face === 'ink' ? this.inkMat(d.ink) : this.mats.paper);
    front.position.z = THICK / 2 + 0.0004;
    const back = new Mesh(this.geo.face, this.backMat(d));
    back.rotation.y = Math.PI;
    back.position.z = -THICK / 2 - 0.0004;
    // the extrusion's caps would sit on top of the faces; draw only its sides
    const edge = new Mesh(this.geo.edge, [this.mats.hidden, d.face === 'ink' ? this.inkEdgeMat(d.ink) : this.mats.paperEdge]);
    edge.position.z = -THICK / 2;
    for (const m of [front, back]) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
    const h = this.hosts(d.id);
    const cssFront = new CSS3DObject(h.front);
    cssFront.position.z = THICK / 2 + 0.002;
    const cssBack = new CSS3DObject(h.back);
    cssBack.rotation.y = Math.PI;
    cssBack.position.z = -THICK / 2 - 0.002;
    cssFront.visible = cssBack.visible = false;
    // CSS3DObject makes its element clickable; only marked controls should be
    h.front.style.pointerEvents = 'none';
    h.back.style.pointerEvents = 'none';
    group.add(front, back, edge, cssFront, cssBack);
    this.scene.add(group);

    const s = {
      x: new Spring(),
      y: new Spring(),
      z: new Spring(),
      rx: new Spring(0, SPRINGS.tilt),
      ry: new Spring(0, SPRINGS.flip),
      rz: new Spring(),
    };
    const c: CardObj = {
      data: d,
      group,
      front,
      back,
      edge,
      cssFront,
      cssBack,
      s,
      role: 'pile',
      pileIndex: 0,
      mode: 'spring',
      fly: { vx: 0, vy: 0, vz: 0, vrx: 0, vry: 0, vrz: 0, t: 0 },
      faceUntil: 0,
      removeAt: 0,
      jitter: {
        x: (hash01(d.id, 1) - 0.5) * 10,
        y: (hash01(d.id, 2) - 0.5) * 6,
        rz: (hash01(d.id, 3) - 0.5) * 0.07,
      },
      exitDir: -1,
      leftFlipped: false,
      unflipping: false,
    };
    this.applyScale(c);
    this.cards.set(d.id, c);
    return c;
  }

  private destroy(c: CardObj) {
    this.scene.remove(c.group);
    c.cssFront.element.remove();
    c.cssBack.element.remove();
    this.cards.delete(c.data.id);
    if (this.top === c) this.top = null;
  }

  /** Point a card's springs at where its role says it should be. */
  private target(c: CardObj, snap = false) {
    const r = this.rest();
    const set = (k: keyof CardObj['s'], v: number) => (snap ? c.s[k].set(v) : (c.s[k].target = v));
    if (c.role === 'top') {
      const tilt = this.pressTilt ?? this.hoverTilt;
      set('x', r.x);
      set('y', r.y);
      set('z', this.pressTilt ? TUNE.press.sink : 0);
      set('rx', tilt.y);
      set('ry', (this.flipped ? Math.PI : 0) + (this.flipped ? -tilt.x : tilt.x));
      set('rz', 0);
    } else if (c.role === 'pile') {
      const i = c.pileIndex;
      set('x', r.x + c.jitter.x);
      set('y', r.y + this.H * TUNE.pileRise + c.jitter.y + i * 2);
      set('z', this.pileZ(i));
      set('rx', 0);
      set('ry', Math.PI);
      set('rz', c.jitter.rz);
    }
  }

  private at(ms: number, fn: () => void) {
    this.queue.push({ at: performance.now() + ms, fn });
    this.kick();
  }

  sync(state: DeckState) {
    const now = performance.now();
    const wasFlipped = this.flipped;
    this.flipped = state.flipped;
    if (this.top && wasFlipped && !state.flipped && state.top?.id === this.top.data.id) this.top.unflipping = true;
    const wanted = new Map<string, { d: DeckCard; role: Role; i: number }>();
    if (state.top) wanted.set(state.top.id, { d: state.top, role: 'top', i: 0 });
    state.pile.forEach((d, i) => {
      if (!wanted.has(d.id)) wanted.set(d.id, { d, role: 'pile', i });
    });

    const dealing = state.transition === 'init' || state.transition === 'redeal';
    const r = this.rest();

    // Cards on their way out
    let sweep = 0;
    for (const c of [...this.cards.values()]) {
      if (wanted.has(c.data.id) || c.role === 'leaving') continue;
      const wasTop = c.role === 'top';
      c.role = 'leaving';
      if (wasTop && c.mode !== 'fly') {
        // its words go with it (a swiped card already set this when thrown)
        c.leftFlipped = wasFlipped;
        c.faceUntil = now + TIMING.faceLinger;
      }
      if (dealing) {
        // the old deck drops away
        const delay = sweep++ * 40;
        this.at(delay, () => {
          c.s.y.target = r.y - this.layout.vh - this.H;
          c.s.rz.target += (hash01(c.data.id, 9) - 0.5) * 0.6;
        });
        c.removeAt = now + 900 + delay;
      } else if (state.transition === 'pass' && wasTop) {
        this.tuck(c);
      } else if (wasTop && c.mode !== 'fly') {
        this.toss(c, state.dir, 0, 0, wasFlipped);
      } else if (c.mode !== 'fly') {
        c.removeAt = now; // bottom of the pile, out of sight
      }
    }

    // Cards staying or arriving
    let dealt = 0;
    const pileCount = state.pile.length;
    for (const [id, w] of wanted) {
      let c = this.cards.get(id);
      const fresh = !c;
      if (!c) c = this.create(w.d);
      const prevRole = c.role;
      c.role = w.role;
      c.pileIndex = w.i;
      c.removeAt = 0;
      if (c.mode === 'fly') c.mode = 'spring';

      if (fresh) {
        if (dealing) {
          // rise in from below, face-down, back of the pile first
          const order = w.role === 'top' ? pileCount : pileCount - 1 - w.i;
          c.s.x.set(r.x + c.jitter.x);
          c.s.y.set(r.y - this.layout.vh * 0.75 - this.H);
          c.s.z.set(this.pileZ(w.role === 'top' ? 0 : w.i));
          c.s.ry.set(Math.PI);
          c.s.rz.set(c.jitter.rz + 0.25);
          c.s.rx.set(0);
          for (const k of ['x', 'y', 'z', 'rz'] as const) c.s[k].configure(SPRINGS.deal);
          const card = c;
          const delay = (pileCount - order) * TIMING.dealStagger + dealt++ * 0;
          if (w.role === 'top') {
            card.role = 'pile';
            card.pileIndex = 0;
            this.at(delay, () => this.target(card));
            this.at(delay + TIMING.dealFlip, () => {
              if (this.cards.get(id) !== card || card.role === 'leaving') return;
              card.role = 'top';
              for (const k of ['x', 'y', 'z', 'rz'] as const) card.s[k].configure(SPRINGS.settle);
              this.target(card);
            });
          } else {
            this.at(delay, () => this.target(card));
            this.at(delay + 600, () => {
              for (const k of ['x', 'y', 'z', 'rz'] as const) card.s[k].configure(SPRINGS.settle);
            });
          }
          if (w.role === 'top') this.top = c;
          continue;
        }
        if (w.role === 'top' && state.transition === 'back') {
          // comes back in from the side it left
          const from = state.dir;
          c.s.x.set(r.x + from * (this.layout.vw / 2 + this.W));
          c.s.y.set(r.y + 30);
          c.s.z.set(60);
          c.s.ry.set(-from * 0.6);
          c.s.rz.set(-from * 0.35);
          c.s.rx.set(0);
        } else if (w.role === 'top') {
          // a card that wasn't in the pile (Hot Seat's pass swaps one in):
          // drawn face-down off the pile, then turned up like any other
          c.role = 'pile';
          c.pileIndex = 0;
          this.target(c, true);
          c.role = 'top';
        } else {
          // appears at the bottom of the pile
          this.target(c, true);
          c.s.z.set(c.s.z.value - 30);
        }
      }
      if (w.role === 'top') {
        this.top = c;
        if (prevRole !== 'top') c.faceUntil = 0;
      }
      if (prevRole === 'top' && w.role !== 'top') c.faceUntil = now + TIMING.faceLinger;
      this.target(c);
    }
    this.kick();
  }

  private tuck(c: CardObj) {
    const r = this.rest();
    c.mode = 'spring';
    c.s.y.target = r.y - this.H * 0.9;
    c.s.z.target = 60;
    c.s.ry.target = Math.PI;
    c.s.rz.target = 0.12;
    this.at(TIMING.passUnder, () => (c.s.z.target = this.pileZ(8) - 30));
    this.at(TIMING.passRise, () => {
      c.s.y.target = r.y + this.H * TUNE.pileRise;
      c.s.rz.target = c.jitter.rz;
    });
    // words stay on while it drops in front, until it slides under the deck
    c.faceUntil = performance.now() + TIMING.passUnder;
    c.removeAt = performance.now() + TIMING.passGone;
  }

  /** Throw a card off the table. Velocity in px/ms (screen), optional. */
  private toss(c: CardObj, dir: -1 | 1, vx: number, vy: number, flipped = this.flipped) {
    const speed = Math.max(Math.abs(vx), TUNE.toss.minSpeed) * 1000;
    c.mode = 'fly';
    c.exitDir = dir;
    c.leftFlipped = flipped;
    c.fly = {
      vx: dir * speed,
      vy: -vy * 1000 * 0.6 + 120,
      vz: TUNE.toss.rise,
      vrx: 0.4,
      vry: dir * TUNE.toss.tumble,
      vrz: -dir * TUNE.toss.spin,
      t: 0,
    };
    c.removeAt = performance.now() + TIMING.flyMax;
    // its words fly with it until it's off the table (removed sooner once off-screen)
    c.faceUntil = c.removeAt;
  }

  /* ── Gestures ─────────────────────────────────────────── */

  /** Finger down at (px, py) inside the card. */
  press(px: number, py: number) {
    if (!this.top) return;
    this.pressTilt = {
      x: (px / this.W - 0.5) * TUNE.press.tilt,
      y: (py / this.H - 0.5) * TUNE.press.tilt,
    };
    if (this.top.mode === 'spring') this.target(this.top);
    this.kick();
  }

  unpress() {
    this.pressTilt = null;
    if (this.top && this.top.mode === 'spring') this.target(this.top);
    this.kick();
  }

  /** The finger has moved (dx, dy) px since press. */
  drag(dx: number, dy: number) {
    const c = this.top;
    if (!c) return;
    const r = this.rest();
    this.pressTilt = null;
    c.mode = 'drag';
    this.dragging = c;
    const nx = dx / this.W;
    const base = this.flipped ? Math.PI : 0;
    c.s.x.set(r.x + dx);
    c.s.y.set(r.y - dy * TUNE.drag.y);
    c.s.z.target = TUNE.drag.lift;
    c.s.rz.set(-nx * TUNE.drag.rz);
    c.s.ry.set(base + nx * TUNE.drag.ry);
    c.s.rx.target = (dy / this.H) * TUNE.drag.rx;
    this.kick();
  }

  /**
   * Let go. Returns the direction if the card was thrown, otherwise null and
   * it springs home carrying the finger's velocity.
   */
  release(dx: number, vx: number, vy: number): -1 | 1 | null {
    const c = this.top;
    this.dragging = null;
    this.pressTilt = null;
    if (!c) return null;
    const far = Math.abs(dx) > this.W * TUNE.commit.distance;
    const flick = Math.abs(vx) > TUNE.commit.velocity && Math.abs(dx) > 16 && Math.sign(vx) === Math.sign(dx);
    if (c.mode === 'drag' && (far || flick)) {
      const dir = (Math.sign(dx) || 1) as -1 | 1;
      this.toss(c, dir, vx, vy);
      this.kick();
      return dir;
    }
    c.mode = 'spring';
    c.s.x.velocity = vx * 1000;
    c.s.y.velocity = -vy * 1000 * TUNE.drag.y;
    this.target(c);
    this.kick();
    return null;
  }

  /** Decorative tilt toward a mouse pointer (fine pointers only). */
  hover(nx: number | null, ny: number | null) {
    this.hoverTilt = nx === null || ny === null ? { x: 0, y: 0 } : { x: nx * TUNE.hover, y: ny * TUNE.hover };
    if (this.top && this.top.mode === 'spring') this.target(this.top);
    this.kick();
  }

  /* ── Loop ─────────────────────────────────────────────── */

  private kick() {
    if (this.raf || this.disposed) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (this.disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;

    if (this.queue.length) {
      const due = this.queue.filter((q) => q.at <= now);
      this.queue = this.queue.filter((q) => q.at > now);
      for (const q of due) q.fn();
    }

    let busy = this.queue.length > 0 || this.dragging !== null;
    for (const c of [...this.cards.values()]) {
      if (c.removeAt && now >= c.removeAt) {
        this.destroy(c);
        continue;
      }
      if (c.mode === 'fly') {
        const f = c.fly;
        f.t += dt;
        f.vy += TUNE.toss.gravity * dt;
        c.s.x.value += f.vx * dt;
        c.s.y.value += f.vy * dt;
        c.s.z.value += f.vz * dt;
        c.s.rx.value += f.vrx * dt;
        c.s.ry.value += f.vry * dt;
        c.s.rz.value += f.vrz * dt;
        const off = Math.abs(c.s.x.value - this.rest().x) > this.layout.vw / 2 + this.W * 1.3;
        if (off) c.removeAt = now;
        busy = true;
      } else {
        // integrate in small steps so stiff springs stay stable
        const steps = Math.ceil(dt / (1 / 240));
        const h = dt / steps;
        for (const k of ['x', 'y', 'z', 'rx', 'ry', 'rz'] as const) {
          const sp = c.s[k];
          if (c.mode === 'drag' && k !== 'z' && k !== 'rx') continue;
          for (let i = 0; i < steps; i++) sp.step(h);
          if (!sp.settled(settleEps(k))) busy = true;
        }
      }
      if (c.removeAt) busy = true;
      this.place(c, now);
      if (c.faceUntil > now) busy = true;
    }

    this.renderer.render(this.scene, this.camera);
    this.css.render(this.scene, this.camera);
    if (busy) this.raf = requestAnimationFrame(this.frame);
  };

  /** Is the card's front toward the camera? (Its group transform is current.) */
  private frontFacing(c: CardObj) {
    this.normal.set(0, 0, 1).applyQuaternion(c.group.quaternion);
    return this.normal.dot(this.toEye.copy(this.camera.position).sub(c.group.position)) > 0;
  }

  private place(c: CardObj, now: number) {
    const ry = c.s.ry.value;
    // lift while turning over, so the card clears the pile behind it
    const turning = Math.abs(Math.sin(ry));
    const lift = c.mode === 'fly' ? 0 : turning * TUNE.lift * this.W;
    c.group.position.set(c.s.x.value, c.s.y.value, c.s.z.value + lift);
    c.group.rotation.set(c.s.rx.value, ry, c.s.rz.value, 'YXZ');
    // The HTML layer always draws above the WebGL canvas, so words may only
    // show on the card that is actually in front: the top card, or one on its
    // way out (thrown, or passed until it slides under). A leaving card keeps
    // both sides' words, each shown only while its side faces the camera (not
    // left to CSS backface-visibility), so it never tumbles over to a blank
    // face. Backs carry words only once someone turned the card over.
    if (c.unflipping && Math.cos(ry) > 0.9) c.unflipping = false;
    const isTop = c.role === 'top';
    const leaving = c.role === 'leaving' && c.faceUntil > now;
    const front = this.frontFacing(c);
    c.cssFront.visible = front && ((isTop && c.s.z.value > this.pileZ(0) / 2) || leaving);
    c.cssBack.visible = !front && ((isTop && (this.flipped || c.unflipping)) || (leaving && c.leftFlipped));
    // stack order: the top card and anything in the air draw last
    c.group.renderOrder = c.role === 'pile' ? -c.pileIndex : 10;
  }

  /** Force one frame (after fonts load, etc.). */
  redraw() {
    this.kick();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    for (const c of [...this.cards.values()]) this.destroy(c);
    this.geo.face.dispose();
    this.geo.edge.dispose();
    this.grain.dispose();
    for (const t of this.backTextures) t.dispose();
    this.mats.paper.dispose();
    this.mats.paperEdge.dispose();
    this.mats.hidden.dispose();
    for (const m of [...this.mats.ink.values(), ...this.mats.inkEdge.values(), ...this.mats.back.values()]) m.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.css.domElement.remove();
  }
}
