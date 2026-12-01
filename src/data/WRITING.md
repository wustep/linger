# Writing linger cards

The goal is great conversations with friends. A good card gets someone telling a
story and gets someone else asking a follow-up. Before you add one, ask: would I
actually ask this at a friend's kitchen table at 1am?

## Do

- **Open-ended.** Invite a story, a reason, a memory, an opinion. Not yes/no, not trivia.
- **Specific beats abstract.** "What's a meal you could eat once a week forever?" beats "What's your favorite food?"
- **Short.** Aim for under 110 characters. Read it aloud: one breath.
- **Second person.** "You" is whoever is holding the phone. Say "someone here", "this group" or "the person to your left" for others.
- **Warm, curious, a little funny.** Nerdy and startup-adjacent is fine; inside-baseball is not.
- **Depth is honest.** 1 light (anyone can answer in a minute, no stakes). 2 medium (personal, a real story). 3 deep (values, regrets, fear, love; still safe to answer at a party).

## Don't

- Name real people: not celebrities, not public figures, not anyone's friends. "A major AI lab" not a company name.
- Copy cards from other games. Rewrite every idea in your own words.
- Therapy-speak, "spill the tea", forced edginess, or anything sexual beyond PG-13 flirting.
- Questions that only work for one kind of person (assume some people are single, some partnered, some not from the US, some not in tech).

## Types

| Type | DSL | Notes |
| --- | --- | --- |
| Talk | `talk(depth, text)` | The core. A question for whoever holds the phone. |
| Predict | `predict(scope, depth, text, { p })` or `{ e }` | `scope` is `world`, `self` or `group`. `text` is the plain question with no numbers asked for. `p` is an event that reads inside `P(…)`; `e` is a quantity that reads inside `E[…]`. Lowercase, digits, no end punctuation, under ~60 characters, and always a time horizon so it can resolve. |
| Would you rather | `wyr(depth, a, b)` | Two balanced options, each under ~60 characters, no "Would you rather" prefix, no end punctuation. The app adds "…then name who'd pick the other". |
| Rank | `rank(depth, prompt, [w, x, y, z])` | A short prompt and four items under ~28 characters. Players rank them and defend #1 and #4. |
| Wild card | `wild(depth, text)` | An instruction for the whole group. Quick, physical or social, no props. |

Predict examples:

```ts
predict('self', 2, 'Will you still live in SF five years from now?', { p: 'you live in SF in 5 years' })
predict('self', 2, 'How many people at this table will be at your 40th birthday?', { e: 'people from this table at your 40th' })
predict('group', 2, 'Will this group still take a trip together every year a decade from now?', { p: 'this group still takes a yearly trip in 10 years' })
```

With probabilistic thinking on, those read as `P(you live in SF in 5 years)` and
`E[people from this table at your 40th]`, followed by "explain why".

## Adding a card

Open the category file in `src/data/cards/`, add a line, run `npm test`. The tests
catch duplicates, missing fields and over-long text. Add `{ also: ['deep'] }` as
the last argument to list a card in more than one deck.

## Hot Seat cards

Hot Seat has its own deck in `src/data/hotseat/cards.ts`. Someone reads each card
to the person in the seat, so "you" is always them. Write questions the room will
want to follow up on. "Who here…" and "Room, weigh in" are welcome: the seat is
the center, but everyone's in it.

- `ask(depth, text)`: one question. A turn ramps light to deep, so every depth needs plenty.
- `quick([five items])`: a lightning round. Five short prompts, answered fast, no explaining.

The last question of every turn comes from the room. The game adds that card.
