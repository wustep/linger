/**
 * Screenshots for the README / PR. Run the dev server, then:
 *   node scripts/shots.mjs http://localhost:5173 shots
 * Needs Playwright (npx playwright install chromium) — not a project dependency.
 * Shots are saved at 2x. The desktop ones in shots/ are scaled down to 1600px wide.
 */
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:5173';
const out = process.argv[3] ?? 'shots';
mkdirSync(out, { recursive: true });

const { chromium } = await import('playwright');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function run(page, tag) {
  const wait = (ms) => page.waitForTimeout(ms);
  const shot = async (name) => {
    await page.evaluate(() => document.activeElement?.blur());
    await wait(150);
    await page.screenshot({ path: `${out}/${tag}-${name}.jpg`, type: 'jpeg', quality: 88 });
  };
  const key = async (k, ms = 1400) => {
    await page.keyboard.press(k);
    await wait(ms);
  };

  /* ── Conversation ── */
  await page.goto(`${base}/`);
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${base}/`);
  await wait(900);
  await shot('01-home');

  // a deck with one of each card type up front, four players, a trivia game
  await page.evaluate(async () => {
    const { ALL_CARDS } = await import('/src/data/cards/index.ts');
    const { ALL_TRIVIA } = await import('/src/data/trivia/cards.ts');
    const find = (fn) => ALL_CARDS.find(fn).id;
    const picks = [
      find((c) => c.type === 'talk' && c.text.startsWith('What role do you play in this group')),
      find((c) => c.type === 'predict' && c.text.includes('AGI')),
      find((c) => c.type === 'wyr' && c.a.startsWith('A dragon')),
      find((c) => c.type === 'rank' && c.prompt === 'Best sound'),
      find((c) => c.type === 'wild' && c.text.includes('quietly great at')),
    ];
    const rest = ALL_CARDS.filter((c) => !picks.includes(c.id) && c.cats[0] === 'friends').slice(0, 20).map((c) => c.id);
    const filters = { cats: 'all', types: ['talk', 'predict', 'wyr', 'rank', 'wild'], scopes: ['world', 'self', 'group'], depth: 'ramp' };
    const session = { key: 'all', filters, seed: 'shots', order: [...picks, ...rest], pos: 0, owed: [] };
    localStorage.setItem('linger:sessions', JSON.stringify({ all: session }));
    localStorage.setItem('linger:current', JSON.stringify('all'));
    localStorage.setItem('linger:played', 'true');
    const tq = ALL_TRIVIA.filter((c) => c.note);
    const pick = tq.find((c) => /piano/i.test(c.q)) ?? tq[0];
    const torder = [pick.id, ...ALL_TRIVIA.filter((c) => c.id !== pick.id).slice(0, 30).map((c) => c.id)];
    localStorage.setItem(
      'linger:players',
      JSON.stringify(['Maya', 'Theo', 'Priya', 'Sam'].map((name, i) => ({ id: `p${i}`, name }))),
    );
    localStorage.setItem(
      'linger:trivia',
      JSON.stringify({ cats: 'all', seed: 'shots', order: torder, pos: 0, revealed: false, wins: { x1: ['p2'], x2: ['p0'], x3: ['p2'] } }),
    );
  });

  await page.goto(`${base}/#/play`);
  await page.reload();
  await wait(2400);
  await shot('02-talk');

  // drag halfway: the card lifts and turns, the next card's back shows
  const box = await page.locator('.stack').boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(cx - i * 7, cy - i * 2.5);
    await wait(16);
  }
  await wait(250);
  await shot('03-swipe-tilt');
  await page.mouse.move(cx, cy);
  await page.mouse.up();
  await wait(900);

  // flip: mid-turn, then the back with its follow-up
  await key('f', 70);
  await shot('04-mid-flip');
  await wait(1200);
  await shot('05-back');
  await key('f', 900);

  await key('ArrowRight');
  await shot('06-predict');
  await page.getByRole('button', { name: 'Probabilistic phrasing' }).click();
  await wait(500);
  await shot('07-predict-prob');
  await page.getByRole('button', { name: 'Probabilistic phrasing' }).click();
  await key('ArrowRight');
  await shot('08-would-you-rather');
  await key('ArrowRight');
  await shot('09-rank');
  await key('ArrowRight');
  await shot('10-wild');
  await page.getByRole('button', { name: 'Options' }).click();
  await wait(800);
  await shot('11-options');
  await page.getByRole('button', { name: 'How to play' }).click();
  await wait(400);
  await shot('12-how-to-play');
  await key('Escape', 500);

  await page.goto(`${base}/#/tonight`);
  await wait(800);
  await shot('13-tonight');

  /* ── Trivia ── */
  await page.goto(`${base}/#/trivia`);
  await wait(800);
  await shot('14-trivia-setup');
  await page.goto(`${base}/#/trivia/play`);
  await page.reload();
  await wait(2400);
  await shot('15-trivia-question');
  await key('f');
  await key('3', 500);
  await shot('16-trivia-who-won');

  /* ── Hot Seat ── */
  await page.goto(`${base}/#/hotseat`);
  await wait(800);
  await shot('17-hotseat-setup');

  // a turn with a light card, a deep card, then the room
  await page.evaluate(async () => {
    const { HOT_SEAT_CARDS } = await import('/src/data/hotseat/cards.ts');
    const { startHotSeat } = await import('/src/lib/hotseat.ts');
    const players = JSON.parse(localStorage.getItem('linger:players'));
    const game = startHotSeat(HOT_SEAT_CARDS, players, { seed: 'shots', length: 3, depth: 'ramp' });
    const find = (t) => HOT_SEAT_CARDS.find((c) => c.kind === 'ask' && c.text.startsWith(t)).id;
    game.turn = {
      player: players[1].id,
      cards: [find('What are you quietly great at'), find('What do you think this group gets wrong'), 'room'],
      pos: -1,
      passed: false,
    };
    game.sat = { [players[0].id]: 1 };
    game.n = 2;
    localStorage.setItem('linger:hotseat', JSON.stringify(game));
  });
  await page.goto(`${base}/#/hotseat/play`);
  await page.reload();
  await wait(2400);
  await shot('18-hotseat-seat');
  await key('ArrowRight', 1600);
  await shot('19-hotseat-question');
  await key('ArrowRight', 1600);
  await key('f', 1300);
  await shot('20-hotseat-follow-up');
  await key('f', 900);
  await key('ArrowRight', 1600);
  await shot('21-hotseat-room');
}

for (const desktop of [false, true]) {
  const ctx = await browser.newContext(
    desktop
      ? { viewport: { width: 1280, height: 820 }, deviceScaleFactor: 2 }
      : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  );
  const page = await ctx.newPage();
  const tag = desktop ? 'desktop' : 'phone';
  page.on('console', (m) => m.type() === 'error' && console.error(`[${tag}] ${m.text()}`));
  await run(page, tag);
  await ctx.close();
}
await browser.close();
console.log(`shots saved to ${out}/`);
