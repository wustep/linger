import { deck, predict, talk, wild } from '../dsl';

export default deck('futures', [
  // ── Predict: the world ───────────────────────────────────────────────
  predict('world', 1, 'Will a major AI lab claim it has built AGI before 2030?', {
    p: 'a major AI lab claims AGI before 2030',
  }),
  predict('world', 1, 'Will a number-one hit song be made mostly by AI before 2030?', {
    p: 'a #1 hit song is mostly AI-made by 2030',
  }),
  predict('world', 1, 'Will you be able to hail a driverless taxi in most big US cities by 2030?', {
    p: 'robotaxis run in most big US cities by 2030',
  }),
  predict('world', 1, 'Will a company with fewer than ten employees be worth a billion dollars by 2030?', {
    p: 'a sub-10-person company is worth $1B by 2030',
    also: ['work'],
  }),
  predict('world', 1, 'Will humans walk on the Moon again before 2030?', {
    p: 'humans walk on the moon before 2030',
  }),
  predict('world', 1, 'How many people will have walked on the Moon by 2035?', {
    e: 'people who have walked on the moon by 2035',
  }),
  predict('world', 1, 'How many people will be living on Mars in 2050?', {
    e: 'humans living on mars in 2050',
  }),
  predict('world', 1, 'Will a ticket to space cost less than a new car by 2040?', {
    p: 'a trip to space costs less than a car by 2040',
  }),
  predict('world', 1, 'Will lab-grown meat be cheaper than regular meat by 2035?', {
    p: 'lab-grown meat is cheaper than farmed by 2035',
  }),
  predict('world', 1, 'Will most new cars sold worldwide be electric by 2035?', {
    p: 'most new cars sold are electric in 2035',
  }),
  predict('world', 1, 'Will SF have more people living in it in 2035 than it does today?', {
    p: 'SF has more residents in 2035 than today',
  }),
  predict('world', 1, 'Will flying air taxis carry paying passengers in a US city by 2030?', {
    p: 'air taxis carry paying riders in the US by 2030',
  }),
  predict('world', 1, 'Will the phone stop being our main device, replaced by something we wear, by 2035?', {
    p: 'phones are no longer our main device by 2035',
  }),
  predict('world', 1, 'How many hours a day will the average person spend looking at screens in 2035?', {
    e: 'daily screen hours per person in 2035',
  }),
  predict('world', 1, 'Will email be mostly gone from work by 2040?', {
    p: 'email is mostly gone at work by 2040',
  }),
  predict('world', 1, 'Will most kids born this year ever learn to drive?', {
    p: 'most kids born in 2026 learn to drive',
  }),
  predict('world', 1, 'Will live translation make language classes rare by 2035?', {
    p: 'live translation makes language classes rare by 2035',
  }),
  predict('world', 1, 'How many countries will there be in the world in 2050?', {
    e: 'UN member countries in 2050',
  }),
  predict('world', 1, 'Will esports be an official Olympic event by 2032?', {
    p: 'esports is an olympic event by 2032',
  }),
  predict('world', 1, 'Will printed books still outsell ebooks in 2035?', {
    p: 'print books outsell ebooks in 2035',
  }),
  predict('world', 1, 'How many people will be alive on Earth in 2100?', {
    e: 'world population in 2100, in billions',
  }),

  predict('world', 2, 'Will an AI make a scientific discovery that wins a top prize by 2035?', {
    p: 'an AI-led discovery wins a top prize by 2035',
  }),
  predict('world', 2, 'Will having an AI as a close friend seem normal, not weird, by 2035?', {
    p: 'AI best friends are normal by 2035',
  }),
  predict('world', 2, 'Will we find clear signs of life beyond Earth by 2050?', {
    p: 'clear evidence of alien life by 2050',
  }),
  predict('world', 2, 'How long will a baby born in 2050 be expected to live?', {
    e: 'life expectancy at birth in 2050',
  }),
  predict('world', 2, 'Will a pill that reliably slows aging be on the market by 2040?', {
    p: 'an approved anti-aging drug exists by 2040',
  }),
  predict('world', 2, 'Will someone alive today live to see their 150th birthday?', {
    p: 'someone alive in 2026 reaches age 150',
  }),
  predict('world', 2, 'How many people will have a brain-computer implant in 2035?', {
    e: 'people with brain implants in 2035',
  }),
  predict('world', 2, 'Will a fusion power plant send electricity to the grid by 2040?', {
    p: 'fusion power reaches the grid by 2040',
  }),
  predict('world', 2, 'How much warmer will the planet be in 2050 than before factories?', {
    e: 'global warming in °C by 2050',
  }),
  predict('world', 2, 'Will a major coastal city start moving neighborhoods inland by 2040?', {
    p: 'a big city relocates districts for the sea by 2040',
  }),
  predict('world', 2, 'Will the five-day office week be the norm again by 2030?', {
    p: 'the 5-day office week is the norm in 2030',
  }),
  predict('world', 2, 'Will someone build a brand-new city that a million people move to by 2050?', {
    p: 'a city built from scratch hits 1M people by 2050',
  }),
  predict('world', 2, 'Will dating apps still be how most couples meet in 2035?', {
    p: 'apps are still how most couples meet in 2035',
  }),
  predict('world', 2, "Will the biggest social app of 2032 be one that doesn't exist yet?", {
    p: 'the top social app in 2032 does not exist yet',
  }),
  predict('world', 2, "What share of today's jobs will be done mostly by machines in 2040?", {
    e: '% of 2026 jobs mostly automated by 2040',
  }),

  predict('world', 3, 'Will a crisis worse than the last pandemic hit the world before 2040?', {
    p: 'a crisis worse than covid hits before 2040',
  }),
  predict('world', 3, 'Will it be better to be born in 2050 than it was to be born in 2026?', {
    p: 'being born in 2050 beats being born in 2026',
  }),

  // ── Predict: yourself ────────────────────────────────────────────────
  predict('self', 1, 'Will you go to space before 2050?', { p: 'you go to space by 2050' }),
  predict('self', 1, 'Will you own a car in 2035?', { p: 'you own a car in 2035' }),
  predict('self', 1, 'How many apps on your home screen today will you still use in 2031?', {
    e: 'home-screen apps you still use in 2031',
  }),
  predict('self', 2, 'Will you live within an hour of where you grew up in 2036?', {
    p: 'you live within an hour of your hometown in 2036',
  }),
  predict('self', 2, 'How many different cities will you have called home by 2040?', {
    e: 'cities you have called home by 2040',
  }),
  predict('self', 2, "Will your job title in 2035 be one that doesn't exist today?", {
    p: 'your 2035 job title does not exist today',
    also: ['work'],
  }),
  predict('self', 2, 'How many hours a week will you spend with friends in person in 2036?', {
    e: 'weekly in-person hours with friends in 2036',
  }),
  predict('self', 3, 'Will you live to see your 100th birthday?', { p: 'you live to 100' }),
  predict('self', 3, 'Will an AI know you better than your closest friend does by 2035?', {
    p: 'an AI knows you better than your best friend by 2035',
  }),
  predict('self', 3, "Will the thing you're most worried about right now still matter in five years?", {
    p: 'your biggest worry today still matters in 2031',
  }),

  // ── Predict: this group ──────────────────────────────────────────────
  predict('group', 1, 'Will someone here start a company people have actually heard of by 2035?', {
    p: 'someone here founds a well-known company by 2035',
  }),
  predict('group', 1, 'Will someone at this table publish a book by 2036?', {
    p: 'someone here publishes a book by 2036',
  }),
  predict('group', 1, 'Will a stranger recognize someone in this room from the internet by 2035?', {
    p: 'a stranger recognizes someone here by 2035',
  }),
  predict('group', 2, 'How many people in this room will still live in this city in 2031?', {
    e: 'people here still in this city in 2031',
  }),
  predict('group', 2, 'How many people here will be living in another country in 2035?', {
    e: 'people here living abroad in 2035',
  }),
  predict('group', 2, 'Will this exact group be in one room together again in 2036?', {
    p: 'this exact group is together again in 2036',
    also: ['friends'],
  }),
  predict('group', 3, 'Will someone here be the person who knows you best in 2040?', {
    p: 'someone here is your closest person in 2040',
  }),

  // ── Talk ─────────────────────────────────────────────────────────────
  talk(1, 'What ordinary thing we do today will people in 2060 find hilarious?'),
  talk(1, "What's something from science fiction you're sure you'll see in your lifetime?"),
  talk(1, 'What invention are you most impatient for?'),
  talk(1, 'What headline from 2040 would you most want to read?'),
  talk(1, "What's something old-fashioned you hope survives the future?"),
  talk(1, "What job today will sound as quaint as 'switchboard operator' by 2050?"),

  talk(2, 'What do we do now that people in 2070 will find barbaric?'),
  talk(2, "What's a prediction you made years ago that came true, or aged terribly?"),
  talk(2, "What's a trend everyone's excited about that you think will fizzle?"),
  talk(2, "What's something people are sleeping on that you think will be huge?"),
  talk(2, "What do you want the world to have figured out by the time you're 80?"),

  talk(3, 'If you could know one thing about your life in 2040, what would you ask?'),
  talk(3, 'If you could send one sentence to yourself ten years from now, what would it say?'),
  talk(3, "What future are you quietly planning for that you haven't told anyone about?"),
  talk(3, "What are you most hopeful about for the future, and what's your evidence?"),
  talk(3, "What part of the future scares you that you don't usually admit?"),
  talk(3, 'What do you hope the next generation does better than ours?'),
  talk(3, 'What would make you feel you lived at exactly the right time in history?'),

  // Wild cards
  wild(1, 'Everyone makes one bold prediction for next year. Someone saves them somewhere to check later.'),
]);
