/**
 * Springs in Apple's terms: `response` (seconds, roughly how long it takes)
 * and `damping` (1 = no overshoot, <1 = a little bounce). They animate from
 * wherever the value is now, with whatever velocity it has, so every motion
 * can be grabbed and redirected mid-flight.
 */
export interface SpringConfig {
  response: number;
  damping: number;
}

export const SPRINGS = {
  /** Settling into place after a gesture: a touch of bounce. */
  settle: { response: 0.42, damping: 0.8 },
  /** Flips: a heavier, more deliberate turn. */
  flip: { response: 0.55, damping: 0.78 },
  /** Pressing and tilting toward the finger: quick and calm. */
  tilt: { response: 0.22, damping: 1 },
  /** Dealing cards in. */
  deal: { response: 0.5, damping: 0.86 },
} satisfies Record<string, SpringConfig>;

export class Spring {
  value: number;
  velocity = 0;
  target: number;
  private k = 0;
  private c = 0;

  constructor(value = 0, cfg: SpringConfig = SPRINGS.settle) {
    this.value = value;
    this.target = value;
    this.configure(cfg);
  }

  configure(cfg: SpringConfig) {
    const omega = (2 * Math.PI) / cfg.response;
    this.k = omega * omega;
    this.c = 2 * cfg.damping * omega;
  }

  /** Jump without animating (drag tracking, spawning). */
  set(value: number, velocity = 0) {
    this.value = value;
    this.target = value;
    this.velocity = velocity;
  }

  step(dt: number) {
    const a = this.k * (this.target - this.value) - this.c * this.velocity;
    this.velocity += a * dt;
    this.value += this.velocity * dt;
  }

  settled(eps = 0.01) {
    return Math.abs(this.target - this.value) < eps && Math.abs(this.velocity) < eps * 10;
  }
}
