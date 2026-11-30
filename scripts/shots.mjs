/**
 * Screenshots for the README / PR. Run the dev server, then:
 *   node scripts/shots.mjs http://localhost:5173 shots
 * Needs Playwright (npx playwright install chromium) — not a project dependency.
 */
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:5173';
const out = process.argv[3] ?? 'shots';
mkdirSync(out, { recursive: true });

const { chromium } = await import('playwright');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

export async function run(page, { base, out, desktop = false }) {
  const tag = desktop ? 'desktop' : 'phone';
  const shot = (name) => page.screenshot({ path: `${out}/${tag}-${name}.png` });
  const wait = (ms) => page.waitForTimeout(ms);

  await page.goto(`${base}/`);
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${base}/`);
  await wait(900);
  await shot('01-home');

  // seed a deck with one of each type up front
  await page.evaluate(async () => {
    const { ALL_CARDS } = await import('/src/data/cards/index.ts');
    const { ALL_TRIVIA } = await import('/src/data/trivia/cards.ts');
    const find = (fn) => ALL_CARDS.find(fn).id;
    const picks = [
      find((c) => c.type === 'talk' && c.text.startsWith('What role do you play in this group')),
      find((c) => c.type === 'predict' && c.text.includes('AGI')),
      find((c) => c.type === 'predict' && c.prob.e && c.text.includes('moved cities')),
      find((c) => c.type === 'wyr' && c.a.startsWith('A dragon')),
      find((c) => c.type === 'rank' && c.prompt === 'Best sound'),
      find((c) => c.type === 'wild' && c.text.includes('quietly great at')),
    ];
    const rest = ALL_CARDS.filter((c) => !picks.includes(c.id) && c.cats[0] === 'friends').map((c) => c.id);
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
  await wait(2200);
  await shot('02-talk');

  // drag halfway: the card lifts and turns, the next card's back shows
  const box = await page.locator('.stack.hit').boundingBox();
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
  await page.keyboard.press('f');
  await wait(70);
  await shot('04-mid-flip');
  await wait(1100);
  await shot('05-back');
  await page.keyboard.press('f');
  await wait(900);

  // predict: plain, then probabilistic
  await page.keyboard.press('ArrowRight');
  await wait(1300);
  await page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('linger:prefs') ?? '{}');
    return p;
  });
  await shot('06-predict-plain');
  await page.locator('.ov-front[data-leaving="false"] [role="radio"]', { hasText: '(x)' }).click();
  await wait(500);
  await shot('07-predict-prob');
  await page.keyboard.press('ArrowRight');
  await wait(1300);
  await shot('08-predict-expected');
  await page.keyboard.press('ArrowRight');
  await wait(1300);
  await shot('09-would-you-rather');
  await page.keyboard.press('ArrowRight');
  await wait(1300);
  await shot('10-rank');
  await page.keyboard.press('ArrowRight');
  await wait(1300);
  await shot('11-wild');

  await page.goto(`${base}/#/tonight`);
  await wait(700);
  await shot('12-tonight');

  await page.goto(`${base}/#/trivia`);
  await wait(700);
  await shot('13-trivia-setup');
  await page.goto(`${base}/#/trivia/play`);
  await page.reload();
  await wait(2200);
  await shot('14-trivia-question');
  await page.getByRole('button', { name: 'Reveal' }).click();
  await wait(1300);
  await page.getByRole('button', { name: /Priya/ }).click();
  await wait(400);
  await shot('15-trivia-who-won');
}

for (const desktop of [false, true]) {
  const ctx = await browser.newContext(
    desktop
      ? { viewport: { width: 1280, height: 820 }, deviceScaleFactor: 2 }
      : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  );
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && console.error(`[${desktop ? 'desktop' : 'phone'}] ${m.text()}`));
  await run(page, { base, out, desktop });
  await ctx.close();
}
await browser.close();
console.log(`shots saved to ${out}/`);
