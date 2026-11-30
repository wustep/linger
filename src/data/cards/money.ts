import { deck, predict, talk, wild, wyr } from '../dsl';

export default deck('money', [
  // ── Talk ─────────────────────────────────────────────────────────────
  talk(1, "What's something you spend money on that others call a waste, but you'll defend to the end?"),
  talk(1, "What's the best thing you've ever bought for under twenty bucks?"),
  talk(1, 'What did you buy with your first real paycheck?'),
  talk(1, 'What will you always pay extra for, and what will you always buy the cheapest version of?'),
  talk(1, "What's your most irrational money habit?"),
  talk(1, "What's a purchase that changed your daily life way more than it should have?"),
  talk(1, 'What free thing is better than its expensive version?'),
  talk(1, "Someone hands you $1,000 that must be spent by sunrise. What's the plan?"),
  talk(1, "What's the most you've ever spent on one meal, and was it worth it?"),
  talk(1, 'What hyped thing did you almost put money into, and how close did you get?'),
  talk(1, 'What do you splurge on that makes you feel like an actual adult?'),
  talk(1, "What's something you'd pay almost anything to never have to do again?"),
  talk(1, "What's the smartest small bet you've ever made?"),

  talk(2, "What's a risk you passed on that you still replay in your head?"),
  talk(2, "What's a lesson about money you had to learn the hard way?"),
  talk(2, 'What did money feel like in your house growing up: tight, quiet, loud, or easy?', {
    also: ['origins'],
  }),
  talk(2, 'How did your family talk about money, and where does that show up in you now?'),
  talk(2, 'Where is your line between being generous and being taken advantage of?'),
  talk(2, 'When did you last lend money to a friend, and how did it go?'),
  talk(2, "What's the biggest bet you've ever made on yourself?"),
  talk(2, 'When has being cheap ended up costing you more?'),
  talk(2, "What's an opportunity you turned down over money, or took only for the money?"),
  talk(2, 'Where do you take more risk: money, love, or work? Which one surprises people?'),
  talk(2, "What's the most generous thing anyone has ever done for you?"),
  talk(2, 'When did you get lucky and let people assume it was skill?'),
  talk(2, 'Who taught you that taking risks was okay, or that it was dangerous?'),
  talk(2, 'What would you quit tomorrow if money stopped mattering?'),
  talk(2, "What's something you own that you'd grab in a fire, and is it worth anything?"),
  talk(2, "What's something you'd never do for any amount of money? Are you sure?"),

  talk(3, "What does 'enough' look like for you, and what would you do differently once you had it?"),
  talk(3, "What's a fear about money you've never said out loud?"),
  talk(3, 'Has money ever changed a friendship of yours? What happened?'),
  talk(3, 'What would you risk almost everything for?'),
  talk(3, 'Do you think a lot more money would make you a better or worse person?'),
  talk(3, 'What do you believe about money that your family would argue with?'),
  talk(3, "What's a risk that paid off for you, and would you take it again knowing the real odds?"),
  talk(3, 'When have you chosen security over something you really wanted?'),
  talk(3, 'Whose financial life do you quietly measure yours against?'),
  talk(3, 'When has money made you feel ashamed, and when has it made you proud?'),

  // ── Predict ──────────────────────────────────────────────────────────
  predict('self', 1, 'Will you own a home before 2032?', { p: 'you own a home by 2032' }),
  predict('self', 1, 'Will you lend money to someone at this table in the next five years?', {
    p: 'you lend money to someone here by 2031',
  }),
  predict('self', 2, 'Will you mostly stop working for money before you turn 60?', {
    p: 'you mostly stop working before 60',
  }),
  predict('self', 2, 'Will one of your investments go up tenfold in the next decade?', {
    p: 'you hold a 10x investment by 2036',
  }),
  predict('self', 2, 'How many different streams of income will you have when you turn 40?', {
    e: 'income streams you have at 40',
  }),
  predict('self', 3, 'Will you be giving away a real chunk of your income every year by 2036?', {
    p: 'you give 10% of your income away yearly by 2036',
  }),
  predict('self', 3, "Five years from now, will you regret passing on a risk you're weighing today?", {
    p: 'in 2031 you regret a risk you skip now',
  }),
  predict('world', 1, 'Will paying with physical cash be rare in US shops by 2035?', {
    p: 'cash is rare in US shops by 2035',
  }),
  predict('world', 1, 'What will a latte cost at a nice café in 2035?', {
    e: 'price of a café latte in 2035',
  }),
  predict('world', 1, 'What will a one-bedroom apartment in SF rent for in 2035?', {
    e: 'monthly rent for an SF one-bedroom in 2035',
  }),
  predict('world', 2, 'Will the US have some form of universal basic income by 2040?', {
    p: 'the US has a basic income program by 2040',
  }),
  predict('world', 2, 'Will most people now under 30 still be renting in 2050?', {
    p: 'most people under 30 today still rent in 2050',
  }),
  predict('world', 2, 'How many times bigger will the stock market be in 2040 than it is today?', {
    e: 'stock market in 2040 as a multiple of today',
  }),

  // ── Would you rather ─────────────────────────────────────────────────
  wyr(1, 'A guaranteed $1 million', 'A coin flip for $10 million'),
  wyr(1, 'Never pay rent again', 'Never pay for food again'),
  wyr(1, 'Be quietly rich', 'Be famous and broke'),
  wyr(1, 'Win the lottery and tell no one', "Have everyone think you won when you didn't"),
  wyr(1, 'Splurge on travel', 'Splurge on your home'),
  wyr(1, 'Only buy secondhand for a year', 'Only buy from one store for a year'),
  wyr(2, 'Double your income and your hours', 'Halve your income and your hours'),
  wyr(2, 'Lend a close friend $5,000', 'Borrow $5,000 from a close friend'),
  wyr(2, 'Bet your savings on your own idea', "Bet your savings on a friend's idea"),
  wyr(2, 'Earn more than all your friends', 'Earn exactly what your friends earn'),
  wyr(2, 'Always make the right call with money', 'Always make the right call with people'),
  wyr(3, 'Take the big risk and fail', 'Skip it and always wonder'),

  // Wild cards
  wild(1, 'Point at who here would win any haggle at a flea market. They show the holder their technique.'),
]);
