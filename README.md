# linger

Question cards for staying up late with friends. One phone on the table, two games in the box:

- **Conversation** — 844 original cards across 12 decks, from easy laughs to the stuff you only say at 1am. Turn the depth dial as the night goes on, or build a ramped deck for tonight.
- **Trivia** — 155 numeric questions with sourced answers. Everyone guesses out loud, the host taps Reveal, then taps whoever was closest.

The cards are 3D (three.js) with crisp HTML type on top. If WebGL is missing, or you've asked your device for reduced motion, it falls back to flat cards.

## Run it

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # deck logic, phrasing, scoring, and checks on every card
npm run build      # static site in dist/
```

It's a static Vite + React app. `vercel.json` is there for Vercel, but any static host works.

## Add a question

Conversation cards live in `src/data/cards/<deck>.ts`, one line each:

```ts
talk(2, "What's a risk you didn't take that still bugs you?"),
predict('self', 2, 'Will you still live in SF five years from now?', { p: 'you live in SF in 5 years' }),
wyr(1, 'A dragon the size of a cat', 'A cat the size of a dragon'),
rank(1, 'Best sound', ['Rain on a roof', 'A crowd going quiet', 'Waves at night', 'A coffee grinder']),
wild(1, 'Everyone teaches the group one word from where they grew up.'),
```

The number is depth: 1 light, 2 medium, 3 deep. Predictions carry both phrasings. The plain question is the text, and `p` / `e` is what shows up as `P(…)` or `E[…]` when probabilistic thinking is on. See [`src/data/WRITING.md`](src/data/WRITING.md) for the house style.

Trivia lives in `src/data/trivia/cards.ts`:

```ts
fact('How many keys are on a standard piano?', 88, { unit: 'keys', source: 'Steinway & Sons', note: '52 white, 36 black.' }),
```

Run `npm test` after adding cards. It catches duplicates, missing fields and text that's too long for a card.

## Where things are

| | |
| --- | --- |
| `src/data/` | cards, categories, trivia |
| `src/lib/` | deck building, the depth ramp, pass-and-owe, scoring (all tested) |
| `src/three/` | the WebGL deck: springs, textures, gestures |
| `src/art/` | the card-back illustrations, hand-written SVG |
| `src/screens/` | home, play, tonight's deck, trivia |

Everything is stored on the device. There are no accounts and no server.
