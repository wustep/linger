import { deck, predict, rank, talk, wild, wyr } from '../dsl';

export default deck('house', [
  // ── Talk · light ─────────────────────────────────────────────
  talk(1, "What's the best dinner party you've ever been to, and what made it work?"),
  talk(1, "What's your signature dish when you're cooking for a crowd?"),
  talk(1, "What's the weirdest house rule you've ever lived under?"),
  talk(1, "What's the best thing a guest has ever accidentally left behind?"),
  talk(1, "What's a chore you secretly enjoy?"),
  talk(1, "What's the most people you've ever squeezed into one apartment, and why?"),
  talk(1, "What's your move when a party is dying?"),
  talk(1, "What's the best name you've seen for a house, a wifi network, or a group chat?"),
  talk(1, "What's a kitchen opinion you'll defend to the death?"),

  // ── Talk · medium ────────────────────────────────────────────
  talk(2, "What's a roommate story you only bring out at parties?"),
  talk(2, "What's the first thing you notice when you walk into someone's home?"),
  talk(2, "What's something a roommate taught you that you still do?"),
  talk(2, "What makes a place feel like home to you, beyond the furniture?"),
  talk(2, "What's the most generous thing a host has ever done for you?"),
  talk(2, "Who's the most memorable guest you've ever hosted, and why?"),
  talk(2, "What's a habit of yours that only people who've lived with you know about?"),
  talk(2, "If you could make one house rule for everyone you ever live with, what is it?"),
  talk(2, "What's a party you threw that went completely off-script?"),
  talk(2, "What does a host owe their guests, and what do guests owe the host?"),
  talk(2, "What's a house tradition you'd steal from somewhere you've lived or visited?"),
  talk(2, "What's something you'd forgive a housemate for that you'd never forgive a partner for?"),
  talk(2, "Who taught you how to make people feel welcome, and what did they do?"),

  // ── Talk · deep ──────────────────────────────────────────────
  talk(3, "What's the hardest conversation you've had with someone you lived with?"),
  talk(3, "Which home from your past do you miss most, and what about it?"),
  talk(3, "What's the best part of living with people you love, and the hardest?"),
  talk(3, "What has living with other people taught you about yourself?"),
  talk(3, "When did a home stop feeling like home, and what changed?"),
  talk(3, "When you're old, who do you want to be living with?"),
  talk(3, "What version of home are you still trying to build?"),
  talk(3, "What kind of table do you hope you're sitting at when you're 70?"),
  talk(3, "When have you felt lonely while living with other people?"),
  talk(3, "What do you hope people feel when they leave your home?"),
  talk(3, "What's something you never said to someone you lived with, but wish you had?"),

  // ── Would you rather ─────────────────────────────────────────
  wyr(1, "Host a dinner for 20 every month", "Host a perfect dinner for 4 every week"),
  wyr(1, "Wash every dish in the house forever", "Clean every bathroom in the house forever"),
  wyr(1, "A house with a hot tub", "A house with a giant kitchen"),
  wyr(1, "Guests who never leave", "Guests who leave without saying goodbye"),
  wyr(1, "Host every holiday for the rest of your life", "Never host anything again"),
  wyr(2, "A party where you know everyone", "A party where you know nobody"),
  wyr(2, "A housemate who's messy but delightful", "A housemate who's spotless but cold"),
  wyr(3, "Live with your five best friends in a tiny house", "Live alone in a huge house far from everyone"),

  // ── Rank ─────────────────────────────────────────────────────
  rank(1, "Worst housemate habit", ["Dishes in the sink", "Loud phone calls", "Eating your leftovers", "Thermostat wars"]),
  rank(1, "Best part of a dinner party", ["The food", "The playlist", "The 1am kitchen hang", "Cleaning up together"]),
  rank(1, "Best house upgrade", ["Sauna", "Projector", "Huge kitchen", "Spare bedroom"]),
  rank(1, "Best party format", ["Potluck", "Costume party", "Game night", "Karaoke"]),
  rank(1, "Most annoying guest", ["Shows up early", "Brings nothing", "Overstays", "Hijacks the playlist"]),
  rank(1, "Best food at 2am", ["Leftovers", "Toast", "Cereal", "Whatever's in the freezer"]),
  rank(2, "Most important in a housemate", ["Clean", "Fun", "Pays rent on time", "Good to talk to"]),
  rank(2, "Hardest house conversation", ["Splitting rent", "Overnight guests", "Cleaning schedule", "Someone moving out"]),

  // ── Wild cards ───────────────────────────────────────────────
  wild(1, "Everyone names one thing in this home they'd grab in a fire. No people or pets."),
  wild(1, "Everyone gives the host a one-sentence review, like they're rating a stay online."),
  wild(1, "Go around the circle and share your most controversial dishwasher-loading opinion."),
  wild(1, "Point at the person here most likely to adopt a pet without asking anyone first."),
  wild(2, "Holder: give a 30-second tour of your dream home. Everyone else asks one question."),
  wild(2, "Point at who here would be the easiest to live with. They name who'd be the hardest."),
  wild(2, "Everyone shares one thing they learned from the worst roommate they ever had."),

  // ── Predict ──────────────────────────────────────────────────
  predict('group', 1, "Will this group still be doing nights like this a year from now?", {
    p: "this group still does nights like this in 1 year",
  }),
  predict('self', 1, "How many dinner parties will you host in the next year?", {
    e: "dinner parties you host in the next 12 months",
  }),
  predict('group', 1, "How many different homes will this group gather in over the next year?", {
    e: "homes this group gathers in over the next year",
  }),
  predict('self', 2, "Will you still be living with roommates three years from now?", {
    p: "you live with roommates in 3 years",
  }),
  predict('self', 2, "Will you be living somewhere with a yard five years from now?", {
    p: "you live somewhere with a yard in 5 years",
  }),
  predict('group', 2, "Will two people here end up living together within five years?", {
    p: "two people here live together within 5 years",
  }),
  predict('group', 3, "Will some of this group own a place together fifteen years from now?", {
    p: "some of this group co-own a place in 15 years",
  }),
  predict('self', 3, "Will you live in a shared house again after you turn 40?", {
    p: "you live in a shared house after age 40",
  }),
]);
