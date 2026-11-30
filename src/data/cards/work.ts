import { deck, predict, rank, talk, wild, wyr } from '../dsl';

export default deck('work', [
  // ── Talk ─────────────────────────────────────────────────────────────
  talk(1, "What's a job you've had that nobody here would guess?"),
  talk(1, 'What did you want to be at eight, and how close did you get?'),
  talk(1, "What's the weirdest thing you've ever been paid to do?"),
  talk(1, "What's a skill you're quietly proud of that will never show up on a résumé?"),
  talk(1, 'Explain your job the way a five-year-old would describe it.'),
  talk(1, "What's a little work ritual of yours that would look strange to an outsider?"),
  talk(1, "What's the most useful thing you learned at a job you hated?"),
  talk(1, "What's a job you'd be hilariously bad at, and how long would you last?"),
  talk(1, 'What craft would you pick up if someone paid you to spend a year learning it?'),
  talk(1, "What's the most overrated habit of so-called productive people?"),
  talk(1, "What's a coworker's habit you quietly stole and still use?"),
  talk(1, 'If you had to teach a class tomorrow on something you know cold, what would it be?'),
  talk(1, "What's the small, satisfying task you save for the end of the day?"),
  talk(1, "What's something you made that you're proud of, even though almost nobody saw it?"),
  talk(1, "What's a hobby you've thought about turning into a job, and what stopped you?"),
  talk(1, "Who was the best boss or teacher you've had, and what did they do that others didn't?"),

  talk(2, 'When did you first feel genuinely good at something?'),
  talk(2, 'What work would you keep doing even if nobody paid you?'),
  talk(2, 'What did a mentor or teacher tell you that only made sense years later?'),
  talk(2, "What's a project you abandoned that you still think about?"),
  talk(2, 'Who here would you most want to build something with, and what would it be?', {
    also: ['friends'],
  }),
  talk(2, "What's the difference between work you're proud of and work that got praised?"),
  talk(2, 'When did you realize you had outgrown a job?'),
  talk(2, 'What does good taste look like in your field, and how did you learn to see it?'),
  talk(2, "What's the hardest feedback you've ever gotten, and was it right?"),
  talk(2, 'What conditions bring out your best work, and how often do you actually get them?'),
  talk(2, "What's an unglamorous part of your work that you've come to love?"),
  talk(2, "What's something everyone at work seems to understand that you quietly don't?"),
  talk(2, "What's the most ambitious thing you've tried that didn't work?"),
  talk(2, 'What job would you have in a parallel life where you made one different choice at 22?'),
  talk(2, "What do you want to be known for at work that you're not known for yet?"),

  talk(3, 'When do you feel most like an impostor, and what makes it go away?'),
  talk(3, 'What would you work on if you knew no one would ever see it?'),
  talk(3, 'Is your ambition really yours, or did someone hand it to you?'),
  talk(3, "What are you afraid you'll regret not trying?"),
  talk(3, 'How much of who you are is your job, and who would you be if it vanished tomorrow?'),
  talk(3, 'What part of your work do you hope outlives you?'),
  talk(3, "What have you given up for your career that you're not sure was worth it?"),
  talk(3, "When did you last do something at work you weren't proud of?"),
  talk(3, "What would it take for you to walk away from what you're building right now?"),
  talk(3, 'What version of success did you used to want that now feels hollow?'),
  talk(3, 'Whose approval are you still working for?', { also: ['deep'] }),
  talk(3, "What's a door you closed on your career that you sometimes wish you could reopen?"),
  talk(3, 'Has work ever cost you a friendship or a relationship? What happened?'),

  // ── Predict ──────────────────────────────────────────────────────────
  predict('self', 1, 'Will you be doing roughly the same kind of work five years from now?', {
    p: 'you do the same kind of work in 2031',
  }),
  predict('self', 1, 'Will you take a year off work on purpose before you turn 45?', {
    p: 'you take a deliberate year off before 45',
  }),
  predict('self', 2, 'Will something you started on your own pay your rent before 2035?', {
    p: 'your own venture pays your rent by 2035',
    also: ['money'],
  }),
  predict('self', 2, 'How many different employers will you have had by the time you turn 50?', {
    e: 'employers you will have had by 50',
  }),
  predict('self', 2, 'Will you be managing other people ten years from now?', {
    p: 'you manage people in 2036',
  }),
  predict('self', 2, 'Could software do most of your current job within ten years?', {
    p: 'AI can do most of your job by 2036',
  }),
  predict('self', 2, 'How many separate careers, not just jobs, will you have had by 70?', {
    e: 'distinct careers you will have had by 70',
  }),
  predict('self', 3, 'Will you still find your work meaningful a decade from now?', {
    p: 'your work feels meaningful in 2036',
  }),
  predict('world', 1, 'Will a four-day workweek be normal for office jobs by 2035?', {
    p: 'a 4-day week is the office norm by 2035',
  }),
  predict('world', 2, 'How many hours will a typical full-time office worker actually work each week in 2040?', {
    e: 'real weekly hours of an office worker in 2040',
  }),

  // ── Rank ─────────────────────────────────────────────────────────────
  rank(1, 'Best perk at a job', ['Great coworkers', 'Flexible hours', 'Free lunch', 'Interesting problems']),
  rank(1, 'Best place to do deep work', ['Coffee shop', 'Library', 'Kitchen table', 'Airplane seat']),
  rank(1, 'Most satisfying work moment', ['Shipping it', 'Cracking the hard part', 'A thank-you note', 'Inbox zero']),
  rank(2, 'What matters most in a job', ['The money', 'The people', 'The mission', 'The craft']),
  rank(2, 'Hardest coworker to work with', ['The micromanager', 'The credit thief', 'The ghost', 'The reply-all hero']),

  // ── Would you rather ─────────────────────────────────────────────────
  wyr(1, 'Never sit through another meeting', 'Never write another email'),
  wyr(1, 'Work four ten-hour days', 'Work six five-hour days'),
  wyr(1, 'Be the best at a job nobody respects', 'Be average at a job everyone admires'),
  wyr(2, 'A brilliant boss who is cruel', 'A kind boss who is clueless'),
  wyr(2, 'Build something millions use for a year', 'Build something a hundred people use for life'),
  wyr(2, 'Get rich doing work you find boring', 'Scrape by doing work you love', { also: ['money'] }),

  // Wild cards
  wild(1, 'Everyone explains their work in one sentence with zero jargon. Vote on who nailed it.'),
]);
