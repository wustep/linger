import { deck, predict, talk, wyr } from '../dsl';

export default deck('beliefs', [
  // ── Talk · light ──────────────────────────────────────────────
  talk(1, "What's a piece of common advice you think is quietly wrong?"),
  talk(1, "What's an opinion you held loudly at 18 that you've quietly dropped?"),
  talk(1, "What's a superstition you follow even though you know better?"),
  talk(1, 'What invention would the world honestly be better off without?'),
  talk(1, "What's an unwritten rule you wish everyone followed?"),
  talk(1, 'What does everyone pretend to enjoy that you suspect nobody actually enjoys?'),
  talk(1, 'Which era would you visit for a week just to hear how people thought?'),
  talk(1, "What's an idea or concept you wish everyone understood?"),
  talk(1, "What's a small everyday thing you think is genuinely a little immoral?"),

  // ── Talk · medium ─────────────────────────────────────────────
  talk(2, "What's a belief of yours you think would lose a vote at this table?"),
  talk(2, 'What did you change your mind about this past year, and what changed it?'),
  talk(2, 'How do you decide when to trust experts over your own gut?'),
  talk(2, 'What would it take to change your mind about something you care about a lot?'),
  talk(2, "What's a technology you think we'll be embarrassed we embraced so fast?"),
  talk(2, "What's a moral rule you break, and how do you justify it?"),
  talk(2, "What's something you believe without being able to prove it?"),
  talk(2, "What's an idea you find beautiful even if it turns out to be false?"),
  talk(2, 'What question do you keep coming back to that has no good answer?'),
  talk(2, 'Which of your beliefs came straight from your parents, and which did you fight for?'),
  talk(2, 'Where do you draw the line between being kind and being honest?'),
  talk(2, "What's an argument you lost that you're secretly glad you lost?"),
  talk(2, 'When was breaking a rule the right call?'),
  talk(2, 'What do most people treat as a personal choice that you think is a moral one?'),
  talk(2, 'What convinced you, one way or the other, about whether people can really change?'),
  talk(2, "What's something you're optimistic about that most people here are cynical about?"),
  talk(2, 'Tell us about a time you had to choose between being right and being kind.'),
  talk(2, "What's something you think AI should never be allowed to decide?"),
  talk(2, "What's an ethical question you think your field is ignoring?"),
  talk(2, 'Where does your sense of right and wrong come from, if you had to name one source?'),

  // ── Talk · deep ───────────────────────────────────────────────
  talk(3, "What's a value you say you hold but don't really live by?"),
  talk(3, 'What do you think the point of all this is, if there is one?'),
  talk(3, "How would you know if you'd become a worse person?"),
  talk(3, 'What do you think happens after we die, and how does that shape how you live?'),
  talk(3, "What's a belief you hold that you're afraid might be wrong?"),
  talk(3, 'What belief did you lose that you sometimes miss?', { also: ['deep'] }),
  talk(3, 'What do you think you owe to strangers?'),
  talk(3, "What would you sacrifice for a principle, and what wouldn't you?"),
  talk(3, 'When have you felt part of something much bigger than yourself?'),
  talk(3, 'When is it right to lie to someone you love?'),
  talk(3, 'What opinion do you keep to yourself because saying it would cost too much?'),
  talk(3, 'What do you hope people say about how you treated them?'),

  // ── Would you rather ──────────────────────────────────────────
  wyr(1, 'Be proven right after you die', 'Be wrong but persuasive while alive'),
  wyr(1, "Read everyone's thoughts for a day", 'Have everyone read yours for an hour'),
  wyr(1, 'Change one thing about the past', 'Learn one thing about the future'),
  wyr(2, 'Always know the truth, even when it hurts', 'Get to choose which truths you learn'),
  wyr(2, 'Be the smartest person in every room', 'Be the kindest person in every room'),
  wyr(2, 'Be remembered by millions for a hundred years', 'Be deeply loved by a few for your whole life'),
  wyr(2, 'Live in a world with no lies', 'Live in a world with no secrets'),
  wyr(2, 'Upload your mind and live forever online', 'Live a normal lifespan in your body'),
  wyr(3, 'A happy life built on a lie you never discover', 'A harder life where you know everything'),
  wyr(3, 'Save one person you love', 'Save a hundred strangers'),

  // ── Predict · the world ───────────────────────────────────────
  predict('world', 1, 'Will people still shake hands as the usual greeting in 2050?', {
    p: 'handshakes are still the usual greeting in 2050',
  }),
  predict('world', 1, 'How many hours a day will the average person spend talking to AI in 2035?', {
    e: 'daily hours the average person talks to AI in 2035',
  }),
  predict('world', 2, 'Will a court anywhere grant legal rights to an AI before 2035?', {
    p: 'a court grants an AI legal rights by 2035',
  }),
  predict('world', 2, 'Will the world be more religious in 2050 than it is today?', {
    p: 'the world is more religious in 2050 than in 2026',
  }),
  predict('world', 2, "Will most people trust an AI's medical advice over a doctor's by 2035?", {
    p: 'most people trust AI medical advice over doctors by 2035',
  }),
  predict('world', 2, 'Will a religion founded after 2000 have ten million followers by 2040?', {
    p: 'a religion founded after 2000 has 10M followers by 2040',
  }),
  predict('world', 2, 'Will people trust scientists more in 2035 than they do now?', {
    p: 'trust in scientists is higher in 2035 than in 2026',
  }),
  predict('world', 2, 'Will most people believe AIs can feel things by 2040?', {
    p: 'most people believe AIs can feel things by 2040',
  }),
  predict('world', 3, 'Will people be more satisfied with their lives in 2050 than today?', {
    p: 'average life satisfaction is higher in 2050 than 2026',
  }),
  predict('world', 3, 'Will most people consider eating meat morally wrong by 2060?', {
    p: 'most people see eating meat as wrong by 2060',
  }),
]);
