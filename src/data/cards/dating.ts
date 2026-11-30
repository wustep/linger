import { deck, predict, rank, talk, wild, wyr } from '../dsl';

export default deck('dating', [
  // ── Talk · light ────────────────────────────────────────────────
  talk(1, "What's the best how-we-met story you've ever heard?"),
  talk(1, "What's a green flag that instantly makes you more interested in someone?"),
  talk(1, "What's an ick you can't get over, even though you know it's irrational?"),
  talk(1, "What's your go-to flirting move, and does it actually work?"),
  talk(1, "What's the worst pickup line you've heard someone use sincerely?"),
  talk(1, 'What would your dating profile say if it had to be brutally honest?'),
  talk(1, "What do you notice first about someone you're into?"),
  talk(1, "What's a date idea you think is wildly underrated?"),
  talk(1, 'What did teenage you think love was going to look like?'),
  talk(1, 'Where do you land on splitting the check on a first date, and why?'),
  talk(1, 'Which fictional couple do you secretly measure real relationships against?'),
  talk(1, 'What does a perfect lazy Sunday with someone you love look like?'),

  // ── Talk · medium ───────────────────────────────────────────────
  talk(2, "What's the most romantic small thing you've seen two people do?"),
  talk(2, "What's a dating rule you used to follow and have since abandoned?"),
  talk(2, "What's the bravest thing you've done to tell someone you liked them?"),
  talk(2, "What's something a past relationship taught you that you still use?"),
  talk(2, "How do you like to be taken care of when you're sick or sad?"),
  talk(2, 'How do you show someone you love them without saying it?'),
  talk(2, 'Which couple do you admire up close, and what do they get right?'),
  talk(2, 'What have you learned about what you need versus what you thought you wanted?'),
  talk(2, "What's a deal-breaker you've loosened up on with time?"),
  talk(2, 'What conversation should every couple have before moving in together?'),
  talk(2, 'When have you liked someone more because of how they handled a bad moment?'),
  talk(2, 'What do you find attractive that surprises people?'),
  talk(2, 'What have dating apps made better, and what have they quietly ruined?'),
  talk(2, "What's something you only learned about yourself by being with someone?"),
  talk(2, "What's the longest you've liked someone without telling them?"),
  talk(2, "What's your one-that-got-away story, real or almost?"),
  talk(2, "How do you know when you're starting to fall for someone?"),
  talk(2, "What's a quality you want in a partner that has nothing to do with romance?"),

  // ── Talk · deep ─────────────────────────────────────────────────
  talk(3, 'How did the relationships you grew up around shape what you look for?'),
  talk(3, 'How has your idea of commitment changed over the years?'),
  talk(3, "What's a fight you're glad you had with someone you loved?"),
  talk(3, "What's the most you've changed for someone? Was it worth it?"),
  talk(3, "What do your friends see in your love life that you sometimes don't?"),
  talk(3, 'What makes you easy to love, and what makes you hard to love?', { also: ['deep'] }),
  talk(3, 'What heartbreak turned out to be a turning point?'),
  talk(3, 'What are you scared to want in a relationship?'),
  talk(3, "What's something you wish you'd said to someone you loved?"),
  talk(3, 'What part of you only comes out once you really trust someone?'),
  talk(3, 'When did you know a relationship was over before you admitted it?'),
  talk(3, "What's something hard to say early on that you'd want a partner to know?"),

  // ── Would you rather ────────────────────────────────────────────
  wyr(1, 'A partner who cooks amazing food', 'A partner who plans amazing trips'),
  wyr(1, 'Always know when someone has a crush on you', 'Never know, but always have the nerve to ask'),
  wyr(1, 'A first date at a museum', 'A first date at a dive bar'),
  wyr(1, 'Get set up by your friends', 'Get set up by an algorithm'),
  wyr(1, 'Live with a partner who never cleans', 'Live with one who cleans at 7am, loudly'),
  wyr(1, 'A wedding with 300 guests', 'Eloping with two witnesses'),
  wyr(2, 'Fall in love fast and hard', 'Fall in love slowly and steadily'),
  wyr(2, 'Date someone exactly like you', 'Date your total opposite'),
  wyr(
    2,
    "Your friends love your partner but your family doesn't",
    "Your family loves them but your friends don't",
  ),
  wyr(2, "Know every detail of your partner's past relationships", 'Know nothing about any of them'),
  wyr(3, 'One great love that ends', 'A good love that lasts forever'),

  // ── Rank ────────────────────────────────────────────────────────
  rank(1, 'Best first date', ['Long walk', 'Dinner', 'Live music', 'Cooking together']),
  rank(1, 'Worst first-date move', ['Phone on the table', 'Rude to the waiter', 'Talks about an ex', 'Late with no text']),
  rank(1, 'Best way to meet someone', ['Through friends', 'Dating app', 'At a party', 'Pure chance']),
  rank(2, 'Hardest thing to compromise on', ['Where to live', 'Kids or no kids', 'Money habits', 'Sleep schedule']),

  // ── Predict · you ───────────────────────────────────────────────
  predict('self', 1, 'Will you go on a truly memorable date in the next year?', {
    p: 'you go on a truly memorable date in the next year',
  }),
  predict('self', 1, 'How many first dates will you go on in the next year?', {
    e: 'first dates you go on in the next 12 months',
  }),
  predict('self', 1, 'How many weddings will you go to in the next three years?', {
    e: 'weddings you attend in the next 3 years',
  }),
  predict('self', 2, 'Will you be married ten years from now?', {
    p: 'you are married in 10 years',
  }),
  predict('self', 2, 'Will you still be friends with an ex ten years from now?', {
    p: 'you are still friends with an ex in 10 years',
  }),
  predict('self', 3, "Will you be in a relationship you're happy in five years from now?", {
    p: 'you are happily partnered in 5 years',
  }),

  // Wild cards
  wild(1, 'Go around the circle: describe your ideal first date in exactly five words.'),
  wild(1, 'Everyone gives the holder one honest, kind note on their flirting style.'),
  wild(2, 'Everyone names a small, unglamorous thing that makes them feel loved. Go fast.'),
]);
