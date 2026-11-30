import { deck, predict, talk, wild, wyr } from '../dsl';

export default deck('stages', [
  // ── Talk · light ────────────────────────────────────────────────
  talk(1, "What age have you been so far that you'd happily go back to for a week?"),
  talk(1, 'What did you think adults did all day when you were a kid?'),
  talk(1, 'What did you think was "old people stuff" at 15 that you now love?'),
  talk(1, 'What was 10-year-old you completely obsessed with?'),
  talk(1, 'What did teenage you think your life would look like right now?'),
  talk(1, "What's a milestone that felt way less dramatic than you expected?"),
  talk(1, "What's a birthday you remember vividly, and why that one?"),
  talk(1, "What's a grown-up skill you're still faking?"),
  talk(1, 'What do you hope 70-year-old you is doing on a random Tuesday?'),
  talk(1, 'When did you first realize you were officially an adult?'),
  talk(1, 'Turning 30: dread, relief or shrug? Why?'),
  talk(1, "What's a phase you went through that you're secretly still a little proud of?"),
  talk(1, 'Describe your ideal next decade in three words.'),

  // ── Talk · medium ───────────────────────────────────────────────
  talk(2, "What did you get right at 20 that you've only recently given yourself credit for?"),
  talk(2, "What advice would you give 18-year-old you, knowing they wouldn't listen?"),
  talk(2, 'Which year of your life changed you the most, and how?'),
  talk(2, "What's something your twenties taught you the hard way?"),
  talk(2, "What's something you've stopped worrying about as you got older?"),
  talk(2, "What's the biggest gap between how you pictured 30 and how it actually looks?"),
  talk(2, "What did you have figured out at 25 that you've since un-figured out?"),
  talk(2, "What are you glad you did before you had real responsibilities?"),
  talk(2, 'What friendship from an earlier chapter do you wish had made it to this one?'),
  talk(2, 'What part of getting older are you genuinely looking forward to?'),
  talk(2, 'What used to embarrass you about yourself that you now love?'),
  talk(2, 'What would you tell someone ten years younger about the decade ahead of them?'),
  talk(2, "What's an age you'd never want to be again?"),
  talk(2, 'What surprised you most about the year you first moved out?'),
  talk(2, "What are people your age supposed to want that you just don't?"),
  talk(2, 'What do you want to be true about your life by the time you turn 40?'),
  talk(2, 'What did you think would make you feel grown up, and what actually did?'),

  // ── Talk · deep ─────────────────────────────────────────────────
  talk(3, "What timeline do you feel behind on, and whose timeline is it really?"),
  talk(3, 'Which version of yourself do you miss the most?', { also: ['deep'] }),
  talk(3, 'What are you afraid of losing as you get older?'),
  talk(3, "What do you understand about the people who raised you now that you couldn't at 20?"),
  talk(3, "What's a chapter of your life you've never really told anyone about?"),
  talk(3, 'What would 80-year-old you want you to stop wasting time on?'),
  talk(3, 'What did you give up to become who you are now? Was it worth it?'),
  talk(3, "What do you want to ask an older relative before it's too late to ask?"),
  talk(3, "What milestone is everyone expecting from you that you're not sure you want?"),
  talk(3, 'Which part of your younger self do you most want to protect?'),
  talk(3, "What did a hard year give you that an easy one couldn't have?"),
  talk(3, "What's the gap between the life you planned and the one you're living? Is it a good gap?"),
  talk(3, 'What legacy, even a tiny one, do you want to leave?'),

  // ── Would you rather ────────────────────────────────────────────
  wyr(1, 'Be 22 again, knowing what you know now', 'Skip to 50 with everything figured out'),
  wyr(2, 'Peak in your twenties', 'Peak in your sixties'),
  wyr(2, 'Relive your teenage years with a cheat sheet', 'Get 10 extra healthy years at the end'),
  wyr(3, "Know the age you'll die", "Know the age you'll be happiest"),

  // ── Predict · you ───────────────────────────────────────────────
  predict('self', 1, 'Will you throw yourself a big party for your next milestone birthday?', {
    p: 'you throw a big party for your next decade birthday',
  }),
  predict('self', 1, 'How many different homes will you live in over the next ten years?', {
    e: 'homes you live in over the next 10 years',
  }),
  predict('self', 1, 'Will you have a pet five years from now?', {
    p: 'you have a pet in 5 years',
  }),
  predict('self', 1, 'How many countries will you have visited by the time you turn 50?', {
    e: 'countries you have visited by 50',
  }),
  predict('self', 1, 'Will you finish a marathon, or something equally silly, before 40?', {
    p: 'you finish a marathon before 40',
  }),
  predict('self', 1, 'Will you pick up a serious new hobby in the next year?', {
    p: 'you take up a serious new hobby in the next year',
  }),
  predict('self', 2, 'Will you live in the same city ten years from now?', {
    p: 'you live in this city in 10 years',
  }),
  predict('self', 2, 'Will you be closer to your family five years from now?', {
    p: 'you are closer to your family in 5 years',
  }),
  predict('self', 2, 'Will you move back to where you grew up someday?', {
    p: 'you move back to your hometown within 15 years',
    also: ['origins'],
  }),
  predict('self', 2, 'At what age will you actually stop working for money, if ever?', {
    e: 'the age you stop working for money',
  }),
  predict('self', 3, 'Will you be raising a kid ten years from now?', {
    p: 'you are raising a kid in 10 years',
  }),
  predict('self', 3, 'Will you look back on this year as a turning point?', {
    p: 'you call this year a turning point 10 years from now',
  }),
  predict('self', 3, 'Will 40-year-old you be proud of what you did with your thirties?', {
    p: 'you are proud of your 30s when you turn 40',
  }),

  // Wild cards
  wild(1, 'Go around the circle: where were you, as best you remember, ten years ago tonight?'),
  wild(2, 'Everyone gives the youngest person here one piece of advice in under ten words.'),
]);
