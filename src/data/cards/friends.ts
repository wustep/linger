import { deck, predict, talk, wild, wyr } from '../dsl';

export default deck('friends', [
  // ── Talk · light ─────────────────────────────────────────────
  talk(1, "How did you meet the person here you've known the longest?"),
  talk(1, "What first impression did you have of someone here that turned out to be totally wrong?"),
  talk(1, "What's a running joke with a friend that nobody else would ever understand?"),
  talk(1, "Who was your best friend at ten, and what did you two do all day?"),
  talk(1, "What's the best group chat you've ever been in, and what made it work?"),
  talk(1, "What's a small thing a friend does that instantly fixes your day?"),
  talk(1, "What's the most fun you've ever had on a completely ordinary weeknight?"),
  talk(1, "What's a hobby you only picked up because a friend dragged you into it?"),
  talk(1, "What's the best birthday someone else planned for you?"),
  talk(1, "What's a trip with friends where everything went wrong and it was still great?"),
  talk(1, "What's the most random way you've ever made a friend?"),
  talk(1, "If this group had a theme song, what would it be?"),
  talk(1, "Which friend's cooking would you cross the city for, and what are you ordering?"),
  talk(1, "Which friend has weirdly great taste in something oddly specific?"),
  talk(1, "What's your go-to move when a friend is having a bad day?"),
  talk(1, "What's a tradition you have with one friend that you'd never break?"),
  talk(1, "What's the best advice a friend ever gave you that you completely ignored?"),
  talk(1, "Who here would you trust to order for you at a restaurant, and why?"),
  talk(1, "What's the story this group tells about you, whether you like it or not?"),
  talk(1, "What's the dumbest thing you and your teenage friends thought was a great idea?"),

  // ── Talk · medium ────────────────────────────────────────────
  talk(2, "What's something a friend taught you without realizing they were teaching you?"),
  talk(2, "Which friendship has surprised you most by lasting?"),
  talk(2, "What's a friendship you let fade that you'd like to restart?"),
  talk(2, "What do your oldest friends know about you that newer friends would never guess?"),
  talk(2, "When did a friend show up for you in a way you didn't expect?"),
  talk(2, "What turns someone from a person you know into an actual friend?"),
  talk(2, "What's a habit you quietly stole from a friend?"),
  talk(2, "In a crisis, are you the planner, the listener, or the distraction? How do you know?"),
  talk(2, "What's the most useful thing a friend was brutally honest with you about?"),
  talk(2, "Which friend do you become a slightly different person around, and who is that person?"),
  talk(2, "What's the hardest part about making friends as an adult?"),
  talk(2, "What's a conversation with a friend that changed a big decision you made?"),
  talk(2, "What's a friendship that started badly and turned out great?"),
  talk(2, "What made you want to get to know someone here better?"),
  talk(2, "What role do you play in this group that nobody officially gave you?"),
  talk(2, "What's something you've never thanked a friend for, but should?"),
  talk(2, "How can you tell when a new friendship is going to stick?"),
  talk(2, "What's a story about this group you hope gets told at someone's wedding?"),
  talk(2, "Which friend has seen you at your most ridiculous, and what happened?"),
  talk(2, "What's a long-distance friendship you've kept alive, and how did you do it?"),
  talk(2, "What's a friend's dream you're rooting for harder than they know?"),
  talk(2, "What's something you'd want a new friend to know about you early on?"),

  // ── Talk · deep ──────────────────────────────────────────────
  talk(3, "What's something you need from friends that you're bad at asking for?"),
  talk(3, "Which friendship ending taught you the most about yourself?"),
  talk(3, "When have you been a worse friend than you wanted to be?"),
  talk(3, "What do you hope people here say about you when you're not in the room?"),
  talk(3, "Who here has changed you the most, and how?"),
  talk(3, "When did a friend make you feel completely seen?"),
  talk(3, "What's a friendship you outgrew, and do you ever miss who you were in it?"),
  talk(3, "What do you wish you could say to a friend you lost touch with?"),
  talk(3, "When have you felt lonely in a room full of friends?"),
  talk(3, "What's the kindest thing a friend did for you that they've probably forgotten?"),
  talk(3, "How has your idea of a good friend changed since you were twenty?"),
  talk(3, "What's a part of you that only one or two friends really get?"),
  talk(3, "If you started drifting away, what would you want your friends to do?"),
  talk(3, "Who would you want next to you on the worst day of your life, and why them?"),

  // ── Would you rather ─────────────────────────────────────────
  wyr(1, "Only ever see friends in person, never text", "Text all day but see them twice a year"),
  wyr(1, "Always be the one who hosts", "Always be the one who gets invited"),
  wyr(1, "A friend who's always 20 minutes late", "A friend who always cancels the day of"),
  wyr(1, "A crew that goes out every weekend", "A crew that stays in every weekend"),
  wyr(2, "One friend who knows everything about you", "Ten friends who each know a different part"),
  wyr(2, "Hear every honest opinion your friends have of you", "Never find out what any of them really think"),
  wyr(2, "Live next door to your three closest friends", "Live in your dream city without them"),
  wyr(3, "Keep every friend you have now but never make another", "Drift from half of them but meet great new ones every year"),

  // ── Predict · us ─────────────────────────────────────────────
  predict('group', 1, "Will this group still have an active group chat ten years from now?", {
    p: "this group's chat is still active in 10 years",
  }),
  predict('group', 1, "Will this group pull off a trip abroad together in the next two years?", {
    p: "this group takes a trip abroad together within 2 years",
  }),
  predict('group', 1, "How many weddings will people here go to together in the next five years?", {
    e: "weddings this group attends together in the next 5 years",
  }),
  predict('group', 2, "A decade from now, will this group still get away together once a year?", {
    p: "this group still takes a yearly trip in 10 years",
  }),
  predict('group', 2, "Will two people here start a company together within five years?", {
    p: "two people here co-found a company within 5 years",
  }),
  predict('group', 2, "How many people here will have moved cities three years from now?", {
    e: "people here who move cities in the next 3 years",
  }),
  predict('group', 2, "How many kids will this group have between them five years from now?", {
    e: "kids this group has between them in 5 years",
  }),
  predict('group', 3, "Ten years from now, will this group still be the first people you call?", {
    p: "this group is still your first call in 10 years",
  }),

  // ── Wild cards ───────────────────────────────────────────────
  wild(1, "Everyone point at who here is most likely to accidentally start a cult. They get one sentence of defense."),
  wild(1, "Go around the circle and say one word that describes the person to your right. Explain only if asked."),
  wild(1, "Everyone pull up the latest photo on your phone with a friend in it and tell the story behind it."),
  wild(1, "Point at the person here most likely to text you back within a minute."),
  wild(1, "Toast the person who got you out of the house tonight. One sentence, big energy."),
  wild(1, "Holder picks two people here to reenact how they first met, in 30 seconds. Everyone else narrates."),
  wild(2, "Go around the circle and name something the person to your left is quietly great at."),
  wild(2, "Everyone shares the first memory that comes to mind with the person holding the phone."),
  wild(2, "Vote: who here gives the best advice? The winner gives some to the holder, right now."),
  wild(3, "Holder: tell someone here something you admire about them that you've never said out loud."),
  wild(3, "Pick someone here and tell them the moment you knew you two were going to be friends."),
]);
