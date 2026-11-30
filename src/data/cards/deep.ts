import { deck, predict, talk, wild, wyr } from '../dsl';

export default deck('deep', [
  // ── Talk · light ────────────────────────────────────────────────
  talk(1, "What's an ordinary moment from this year you'd want to keep forever?"),
  talk(1, 'What do you do that makes you feel most like yourself?'),
  talk(1, 'What do you find beautiful that most people walk right past?'),
  talk(1, "What's a question you wish people asked you more often?"),
  talk(1, 'What small ritual keeps you sane?'),
  talk(1, 'What makes you feel small in a good way?'),
  talk(1, 'When did you last feel completely at peace? Where were you?'),

  // ── Talk · medium ───────────────────────────────────────────────
  talk(2, "What's a belief about yourself you've had to update in the last few years?"),
  talk(2, 'What are you quietly proud of that you rarely get to talk about?'),
  talk(2, "What are you still figuring out that you thought you'd have solved by now?"),
  talk(2, "What's a version of your life you sometimes daydream about? What's in it?"),
  talk(2, 'Who taught you something important without ever meaning to?'),
  talk(2, 'What part of your personality did you have to grow into?'),
  talk(2, "What's a compliment from years ago that still sticks with you?"),
  talk(2, "What's a failure you're now weirdly grateful for?"),
  talk(2, "What's something you pretend not to care about?"),
  talk(2, 'What makes you feel genuinely seen by someone?'),
  talk(2, 'What would you do with a year where nobody expected anything of you?'),
  talk(2, "What's a rule you live by that you made up yourself?"),
  talk(2, 'When have you surprised yourself by being braver than you expected?'),
  talk(2, "What's a kindness from a stranger you still think about?"),
  talk(2, "What do you need more of right now, and what's in the way?"),
  talk(2, "What's a sentence someone said to you that changed the direction of something?"),
  talk(2, "What's something you love that you've never managed to explain to anyone?"),
  talk(2, 'What do you keep doing even though nobody would notice if you stopped?'),
  talk(2, 'What do you hope never changes about you?'),
  talk(2, "What's something you're slowly learning to accept about yourself?"),
  talk(2, 'When do you feel the most free?'),
  talk(2, 'Which relationship in your life has taught you the most about yourself?'),
  talk(2, "What fear has gotten smaller as you've gotten older? Which one got bigger?"),
  talk(2, "What feels like home to you when you're nowhere near home?"),
  talk(2, "What does love look like when nobody's saying it out loud?"),
  talk(2, 'When did you last feel truly understood?'),
  talk(2, 'What does success look like if nobody else is watching?'),
  talk(2, "If your life had chapter titles, what's this one called?"),
  talk(2, 'What do you think people misunderstand most about you?'),
  talk(2, 'What would you do differently if you knew nobody would judge you for it?'),
  talk(2, "What's a habit you keep meaning to break, and what is it doing for you?"),

  // ── Talk · deep ─────────────────────────────────────────────────
  talk(3, 'When do you feel lonely, even with people around?'),
  talk(3, 'What are you protecting when you get defensive?'),
  talk(3, "What's something you've forgiven someone for without ever telling them?"),
  talk(3, 'What are you most afraid people will find out is hard for you?'),
  talk(3, "Where's the gap between who you are and who people think you are?"),
  talk(3, 'What does your inner voice say when you mess up? Would you talk to a friend that way?'),
  talk(3, "What's something you've had to let go of that wasn't a person?"),
  talk(3, "Who do you miss that you're still in touch with?"),
  talk(3, 'What got you through the loneliest stretch of your life?'),
  talk(3, "What do you think you're here to do? Small answers count."),
  talk(3, "What's something you think about a lot but have never said out loud?"),
  talk(3, 'What are you still forgiving yourself for?'),
  talk(3, 'What will you regret not doing if everything stays exactly as it is?'),
  talk(3, "What makes you feel useful, and what happens to you when you're not?"),
  talk(3, "What's a part of your story you usually skip when you tell it?"),
  talk(3, "What's something you need to hear right now? Let someone here say it to you."),
  talk(3, 'What are you still carrying that you could probably put down?'),
  talk(3, 'Who are you when nobody needs anything from you?'),
  talk(3, "What's a goodbye you didn't get to say properly?"),
  talk(3, "What's a dream you've quietly let go of? Are you at peace with it?"),
  talk(3, 'How do you tell the difference between being okay and just being busy?'),
  talk(3, "What's an apology you're still waiting for, or one you still owe?"),
  talk(3, "What's the bravest honest thing you've ever said to someone?"),
  talk(3, 'How has thinking about mortality changed how you live, if at all?'),
  talk(3, 'Where are you settling, and where are you being wisely patient?'),
  talk(3, "What would you tell someone here that you've never quite found the moment to say?", {
    also: ['friends'],
  }),

  // ── Would you rather ────────────────────────────────────────────
  wyr(2, 'Know exactly how your life turns out', 'Never know until it happens'),
  wyr(3, 'Remember every day of your life', 'Forget your worst year completely'),
  wyr(3, 'Be deeply understood by one person', 'Be admired by everyone else'),
  wyr(3, 'Relive your happiest day once more', "Get one more hour with someone you've lost"),

  // ── Predict · you ───────────────────────────────────────────────
  predict('self', 2, 'Will you be happier five years from now than you are today?', {
    p: 'you are happier in 5 years than today',
  }),
  predict('self', 2, 'How many truly close friends will you have ten years from now?', {
    e: 'truly close friends you have in 10 years',
  }),
  predict('self', 3, 'Will you make peace with your biggest regret in the next decade?', {
    p: 'you make peace with your biggest regret within 10 years',
  }),
  predict('self', 3, 'Will you like the person you are ten years from now?', {
    p: 'you like who you are in 10 years',
  }),

  // Wild cards
  wild(2, 'Ten seconds of silence together. Then everyone says one thing they are grateful for today.'),
  wild(3, 'Holder: tell the person here who has known you longest something you have never thanked them for.'),
]);
