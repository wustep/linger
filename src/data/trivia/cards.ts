import { fact, trivia } from './dsl';
import type { TriviaCard } from './schema';

/**
 * Every answer here is a published, checkable figure. When a number has more
 * than one accepted value, the question pins which one (and the note says so).
 * Add a card: one `fact(...)` line in the right block, then `npm test`.
 */

const science = trivia('science', [
  fact('How many elements are on the periodic table?', 118, {
    unit: 'elements',
    source: 'IUPAC',
    note: 'The last four were named in 2016.',
  }),
  fact('How fast does light travel, in kilometers per second?', 299792, {
    unit: 'km/s',
    source: 'NIST, defined value of c',
    note: 'Exactly 299,792,458 m/s, by definition.',
  }),
  fact('What is absolute zero in degrees Celsius?', -273.15, {
    unit: '°C',
    source: 'NIST',
  }),
  fact('What is the atomic number of gold?', 79, {
    source: 'IUPAC periodic table',
    note: 'Its symbol, Au, comes from the Latin aurum.',
  }),
  fact("What percentage of Earth's atmosphere is nitrogen?", 78, {
    unit: '%',
    source: 'NASA Earth fact sheet',
    note: 'Oxygen is only about 21%.',
  }),
  fact('At what temperature are Celsius and Fahrenheit the same number?', -40, {
    unit: '°',
    source: 'NIST temperature conversion',
  }),
  fact('In what year was the first periodic table published?', 1869, {
    source: 'Royal Society of Chemistry',
  }),
  fact('How fast does sound travel through air at 20 °C, in meters per second?', 343, {
    unit: 'm/s',
    source: 'Encyclopaedia Britannica',
  }),
  fact('At what temperature does iron melt, in °C?', 1538, {
    unit: '°C',
    source: 'Royal Society of Chemistry',
  }),
  fact('At what temperature does liquid nitrogen boil, in °C?', -196, {
    unit: '°C',
    source: 'Royal Society of Chemistry',
  }),
  fact('In what year was penicillin discovered?', 1928, {
    source: 'American Chemical Society',
  }),
  fact('In what year was the double-helix structure of DNA published?', 1953, {
    source: 'Nature, April 1953',
  }),
  fact('How many sides does a snowflake crystal have?', 6, {
    unit: 'sides',
    source: 'NOAA National Severe Storms Laboratory',
    note: 'Water molecules lock into a hexagonal lattice.',
  }),
  fact('In what year was the first vaccine, against smallpox, developed?', 1796, {
    source: 'World Health Organization',
  }),
  fact('How fast does Earth spin at the equator, in km per hour?', 1670, {
    unit: 'km/h',
    source: 'NASA',
    note: 'About 1,040 miles per hour.',
  }),
]);

const space = trivia('space', [
  fact('How many moons does Mars have?', 2, {
    unit: 'moons',
    source: 'NASA',
    note: 'Phobos and Deimos.',
  }),
  fact('How far away is the Moon on average, in kilometers?', 384400, {
    unit: 'km',
    source: 'NASA',
    note: 'You could fit every other planet in the gap.',
  }),
  fact('In what year did humans first land on the Moon?', 1969, {
    source: 'NASA',
  }),
  fact('How many people have walked on the Moon?', 12, {
    unit: 'people',
    source: 'NASA',
    note: 'All between 1969 and 1972.',
  }),
  fact('How long does sunlight take to reach Earth, in minutes?', 8.3, {
    display: '8 min 20 s',
    source: 'NASA',
  }),
  fact('How many Earth days long is a year on Mars?', 687, {
    unit: 'days',
    source: 'NASA Mars fact sheet',
  }),
  fact('In what year was the first artificial satellite launched?', 1957, {
    source: 'NASA',
    note: 'Sputnik 1, about the size of a beach ball.',
  }),
  fact('How wide is the Moon, in kilometers?', 3475, {
    unit: 'km',
    display: '~3,475 km',
    source: 'NASA Moon fact sheet',
    note: 'A bit more than a quarter of Earth’s width.',
  }),
  fact('How hot is the surface of the Sun, in °C?', 5500, {
    unit: '°C',
    display: '~5,500 °C',
    source: 'NASA',
    note: 'The corona above it is millions of degrees.',
  }),
  fact('How many planets in our solar system have rings?', 4, {
    unit: 'planets',
    source: 'NASA',
    note: 'Jupiter, Saturn, Uranus and Neptune.',
  }),
  fact('How old is the universe, in billions of years?', 13.8, {
    display: '~13.8 billion years',
    source: 'NASA / ESA Planck mission',
  }),
  fact('In what year was the Hubble Space Telescope launched?', 1990, {
    source: 'NASA',
  }),
  fact('Roughly how many Earths could fit inside the Sun?', 1300000, {
    display: '~1.3 million',
    source: 'NASA',
  }),
  fact('How many Earth days long is a year on Mercury?', 88, {
    unit: 'days',
    source: 'NASA',
  }),
  fact('In what year was Pluto reclassified as a dwarf planet?', 2006, {
    source: 'International Astronomical Union',
  }),
]);

const body = trivia('body', [
  fact('How many bones are in the adult human body?', 206, {
    unit: 'bones',
    source: 'Encyclopaedia Britannica',
    note: 'Babies start with closer to 300; many fuse.',
  }),
  fact('How many chromosomes does a typical human cell have?', 46, {
    unit: 'chromosomes',
    source: 'National Human Genome Research Institute',
  }),
  fact('How many teeth does a full adult set have, wisdom teeth included?', 32, {
    unit: 'teeth',
    source: 'American Dental Association',
  }),
  fact('How many baby teeth does a child have?', 20, {
    unit: 'teeth',
    source: 'American Dental Association',
  }),
  fact('About how many pints of blood does an average adult have?', 10, {
    unit: 'pints',
    source: 'American Red Cross',
    note: 'Roughly 4.7 liters.',
  }),
  fact('How many bones are in one human hand, wrist included?', 27, {
    unit: 'bones',
    source: 'Encyclopaedia Britannica',
  }),
  fact('How many bones are in one human foot?', 26, {
    unit: 'bones',
    source: 'Encyclopaedia Britannica',
    note: 'Your hands and feet hold over half your bones.',
  }),
  fact('How many bones make up the human skull?', 22, {
    unit: 'bones',
    source: 'Encyclopaedia Britannica',
  }),
  fact('Up to what percentage of an adult human body is water?', 60, {
    unit: '%',
    source: 'US Geological Survey',
  }),
  fact('About how many times does a heart beat in a day?', 100000, {
    unit: 'beats',
    display: '~100,000',
    source: 'Cleveland Clinic',
  }),
  fact('How many ribs does a typical person have?', 24, {
    unit: 'ribs',
    source: 'Encyclopaedia Britannica',
    note: 'Twelve pairs, same for everyone.',
  }),
  fact('How many lobes do your two lungs have in total?', 5, {
    unit: 'lobes',
    source: 'American Lung Association',
    note: 'Three on the right, two on the left to make room for the heart.',
  }),
  fact('What is the traditional "normal" body temperature in °F?', 98.6, {
    unit: '°F',
    source: 'Encyclopaedia Britannica',
    note: 'Set in the 1800s; modern studies run a little lower.',
  }),
  fact('How many tiny bones are in each human ear?', 3, {
    unit: 'bones',
    source: 'Encyclopaedia Britannica',
    note: 'Hammer, anvil and stirrup; the stirrup is the smallest bone you have.',
  }),
]);

const earth = trivia('earth', [
  fact('How tall is Mount Everest, in meters?', 8849, {
    unit: 'm',
    source: 'China–Nepal joint survey, 2020',
  }),
  fact("What percentage of Earth's surface is covered by water?", 71, {
    unit: '%',
    source: 'US Geological Survey',
  }),
  fact('How deep is the deepest point in the ocean, in meters?', 10935, {
    unit: 'm',
    display: '~10,935 m',
    source: 'NOAA, 2021 estimate',
    note: 'The Challenger Deep. Surveys differ by about 50 m.',
  }),
  fact('How many member states does the United Nations have?', 193, {
    unit: 'members',
    source: 'United Nations',
  }),
  fact("How long is Earth's circumference at the equator, in kilometers?", 40075, {
    unit: 'km',
    source: 'NASA Earth fact sheet',
  }),
  fact('How long is the Nile, in kilometers?', 6650, {
    unit: 'km',
    source: 'Encyclopaedia Britannica',
  }),
  fact('What is the hottest air temperature ever officially recorded on Earth, in °C?', 56.7, {
    unit: '°C',
    source: 'World Meteorological Organization',
    note: 'Death Valley, California, 1913.',
  }),
  fact('What is the coldest temperature ever officially recorded on Earth, in °C?', -89.2, {
    unit: '°C',
    source: 'World Meteorological Organization',
    note: 'Vostok Station, Antarctica, 1983.',
  }),
  fact('How many time zones does Russia span?', 11, {
    unit: 'time zones',
    source: 'Encyclopaedia Britannica',
  }),
  fact("What percentage of the world's unfrozen surface fresh water is in Lake Baikal?", 20, {
    unit: '%',
    source: 'UNESCO World Heritage Centre',
  }),
  fact('How old is Earth, in billions of years?', 4.54, {
    display: '~4.5 billion years',
    source: 'US Geological Survey',
  }),
  fact("How tall is the world's highest waterfall, in meters?", 979, {
    unit: 'm',
    source: 'Encyclopaedia Britannica',
    note: 'Angel Falls, Venezuela.',
  }),
  fact('How many countries are in Africa?', 54, {
    unit: 'countries',
    source: 'United Nations',
    note: 'The African Union counts 55 members.',
  }),
  fact('How tall is Mount Kilimanjaro, in meters?', 5895, {
    unit: 'm',
    source: 'Encyclopaedia Britannica',
  }),
]);

const history = trivia('history', [
  fact('For how many years did the Berlin Wall stand?', 28, {
    unit: 'years',
    source: 'Encyclopaedia Britannica',
    note: 'Built in 1961, opened in 1989.',
  }),
  fact('In what year did the Titanic sink?', 1912, {
    source: 'Encyclopaedia Britannica',
  }),
  fact('In what year was the first powered airplane flight?', 1903, {
    source: 'Smithsonian National Air and Space Museum',
    note: 'It lasted 12 seconds.',
  }),
  fact("How many years did the Hundred Years' War actually last?", 116, {
    unit: 'years',
    source: 'Encyclopaedia Britannica',
    note: '1337 to 1453.',
  }),
  fact('How tall was the Great Pyramid of Giza when it was finished, in meters?', 146.6, {
    unit: 'm',
    source: 'Encyclopaedia Britannica',
    note: 'The tallest human-made structure for nearly 4,000 years.',
  }),
  fact('In what year was the Eiffel Tower completed?', 1889, {
    source: 'Société d’Exploitation de la Tour Eiffel',
    note: 'Built for a world’s fair, meant to be temporary.',
  }),
  fact('In what year was the Magna Carta sealed?', 1215, {
    source: 'The British Library',
  }),
  fact('In what year did World War I begin?', 1914, {
    source: 'Encyclopaedia Britannica',
  }),
  fact('In what year was the Great Fire of London?', 1666, {
    source: 'Museum of London',
  }),
  fact('How long is the Great Wall of China, all branches included, in kilometers?', 21196, {
    unit: 'km',
    source: 'China State Administration of Cultural Heritage, 2012',
  }),
  fact('In what year did US women win the constitutional right to vote?', 1920, {
    source: 'US National Archives',
    note: 'The 19th Amendment.',
  }),
  fact('In what year was the Colosseum in Rome inaugurated?', 80, {
    display: 'AD 80',
    source: 'Encyclopaedia Britannica',
    note: 'The opening games ran for 100 days.',
  }),
  fact('In what year was the US Declaration of Independence adopted?', 1776, {
    source: 'US National Archives',
  }),
  fact('In what year was the Rosetta Stone found?', 1799, {
    source: 'The British Museum',
  }),
]);

const tech = trivia('tech', [
  fact('In what year was the first iPhone released?', 2007, {
    source: 'Apple',
  }),
  fact("In what year did CERN put the World Wide Web's software in the public domain?", 1993, {
    source: 'CERN',
  }),
  fact('In what year was the first email sent between two computers?', 1971, {
    source: 'Internet Hall of Fame',
  }),
  fact('In what year did YouTube launch?', 2005, {
    source: 'YouTube',
  }),
  fact('How many characters are in the original ASCII set?', 128, {
    unit: 'characters',
    source: 'ANSI X3.4',
    note: 'Seven bits, so 2⁷.',
  }),
  fact('In what year was the first text message sent?', 1992, {
    source: 'Vodafone',
    note: 'It said "Merry Christmas".',
  }),
  fact('In what year did Wikipedia launch?', 2001, {
    source: 'Wikimedia Foundation',
  }),
  fact('How many possible IPv4 addresses are there?', 4294967296, {
    display: '~4.3 billion',
    source: 'IETF RFC 791',
    note: 'Exactly 2³², which is why we ran out.',
  }),
  fact('In what year did the first Macintosh go on sale?', 1984, {
    source: 'Apple',
  }),
  fact('In what year was the USB standard first released?', 1996, {
    source: 'USB Implementers Forum',
  }),
  fact('In what year was the original Game Boy released?', 1989, {
    source: 'Nintendo',
  }),
  fact('How many characters did a tweet originally allow?', 140, {
    unit: 'characters',
    source: 'Twitter',
    note: 'Sized to fit in one 160-character text message.',
  }),
  fact('How many pixels wide is a 4K UHD TV picture?', 3840, {
    unit: 'pixels',
    source: 'ITU-R BT.2020',
  }),
  fact('In what year was the first Bitcoin block mined?', 2009, {
    source: 'Bitcoin blockchain, block 0',
  }),
]);

const music = trivia('music', [
  fact('How many keys are on a standard piano?', 88, {
    unit: 'keys',
    source: 'Steinway & Sons',
  }),
  fact('How many of those piano keys are black?', 36, {
    unit: 'keys',
    source: 'Steinway & Sons',
  }),
  fact('How many strings does a concert pedal harp have?', 47, {
    unit: 'strings',
    source: 'Lyon & Healy',
  }),
  fact('How many distinct notes are in an octave on a piano?', 12, {
    unit: 'notes',
    source: 'Encyclopaedia Britannica',
  }),
  fact('What frequency, in hertz, is the A that orchestras tune to?', 440, {
    unit: 'Hz',
    source: 'ISO 16',
  }),
  fact('In what year did CDs first go on sale?', 1982, {
    source: 'Sony',
  }),
  fact('In what year did MTV launch?', 1981, {
    source: 'Encyclopaedia Britannica',
  }),
  fact('In what year did the Walkman portable cassette player launch?', 1979, {
    source: 'Sony',
  }),
  fact('In what year did Spotify launch?', 2008, {
    source: 'Spotify',
  }),
  fact('How many valves does a standard trumpet have?', 3, {
    unit: 'valves',
    source: 'Encyclopaedia Britannica',
  }),
  fact('In what year were the first Grammy Awards held?', 1959, {
    source: 'Recording Academy',
  }),
  fact('In what year was the first iPod released?', 2001, {
    source: 'Apple',
    note: '"1,000 songs in your pocket."',
  }),
  fact('In what year was the Woodstock festival?', 1969, {
    source: 'Encyclopaedia Britannica',
  }),
  fact('In what year was the first Eurovision Song Contest?', 1956, {
    source: 'European Broadcasting Union',
  }),
]);

const food = trivia('food', [
  fact('How many teaspoons are in a tablespoon?', 3, {
    unit: 'teaspoons',
    source: 'NIST',
  }),
  fact('In what year was Coca-Cola first sold?', 1886, {
    source: 'The Coca-Cola Company',
    note: 'At a pharmacy soda fountain in Atlanta.',
  }),
  fact('How many cups are in a US gallon?', 16, {
    unit: 'cups',
    source: 'NIST',
  }),
  fact('How many calories are in one gram of fat?', 9, {
    unit: 'kcal',
    source: 'USDA',
    note: 'Protein and carbs are 4.',
  }),
  fact('How many calories are in one gram of alcohol?', 7, {
    unit: 'kcal',
    source: 'USDA',
  }),
  fact('How many milliliters are in a standard bottle of wine?', 750, {
    unit: 'ml',
    source: 'US Alcohol and Tobacco Tax and Trade Bureau',
  }),
  fact('How many standard bottles does a Nebuchadnezzar of champagne hold?', 20, {
    unit: 'bottles',
    source: 'Comité Champagne',
    note: '15 liters.',
  }),
  fact('What percentage of a raw cucumber is water?', 95, {
    unit: '%',
    source: 'USDA FoodData Central',
  }),
  fact('In what year was sliced bread first sold?', 1928, {
    source: 'Smithsonian',
  }),
  fact('What internal temperature should cooked chicken reach, in °F?', 165, {
    unit: '°F',
    source: 'USDA Food Safety and Inspection Service',
    note: 'About 74 °C.',
  }),
  fact('About how many milligrams of caffeine are in a single shot of espresso?', 63, {
    unit: 'mg',
    display: '~63 mg',
    source: 'USDA FoodData Central',
    note: 'A cup of drip coffee has more, around 95 mg.',
  }),
  fact('In what year did instant noodles first go on sale?', 1958, {
    source: 'Nissin Foods',
  }),
  fact('About how many grams of sugar are in one teaspoon?', 4, {
    unit: 'g',
    source: 'American Heart Association',
  }),
]);

const everyday = trivia('everyday', [
  fact('How many ridges are on the edge of a US quarter?', 119, {
    unit: 'ridges',
    source: 'US Mint coin specifications',
    note: 'A dime has 118.',
  }),
  fact('How many dots are on a pair of standard dice?', 42, {
    unit: 'dots',
    source: 'Basic arithmetic: 21 per die',
  }),
  fact('How many ways can six 2×4 LEGO bricks of one color be combined?', 915103765, {
    display: '915,103,765',
    source: 'The LEGO Group',
  }),
  fact('How many hours are in a (non-leap) year?', 8760, {
    unit: 'hours',
    source: 'NIST',
  }),
  fact('How many seconds are in a day?', 86400, {
    unit: 'seconds',
    source: 'NIST',
  }),
  fact('How many grams are in an ounce?', 28.35, {
    unit: 'g',
    source: 'NIST',
  }),
  fact('In what year did Post-it Notes go on sale across the US?', 1980, {
    source: '3M',
    note: 'The glue was a failed attempt at a super-strong adhesive.',
  }),
  fact('How many spaces are on a Monopoly board?', 40, {
    unit: 'spaces',
    source: 'Hasbro',
  }),
  fact('How many tiles are in a standard English Scrabble set?', 100, {
    unit: 'tiles',
    source: 'Hasbro',
  }),
  fact('How many tiles are in a standard double-six domino set?', 28, {
    unit: 'tiles',
    source: 'Encyclopaedia Britannica',
  }),
  fact("How many possible positions does a standard Rubik's Cube have?", 43252003274489856000, {
    display: '~43 quintillion',
    source: "Rubik's Brand",
  }),
  fact('How many sheets of paper are in a ream?', 500, {
    unit: 'sheets',
    source: 'Merriam-Webster',
  }),
  fact('How long is a standard credit card, in millimeters?', 85.6, {
    unit: 'mm',
    source: 'ISO/IEC 7810 ID-1',
  }),
  fact('How many squares of any size are on a chessboard?', 204, {
    unit: 'squares',
    source: 'Sum of squares, 1² through 8²',
    note: 'Not 64: count the 2×2s, 3×3s and up too.',
  }),
]);

const animals = trivia('animals', [
  fact('How many hearts does an octopus have?', 3, {
    unit: 'hearts',
    source: 'Smithsonian Ocean',
  }),
  fact('How many legs does a lobster have?', 10, {
    unit: 'legs',
    source: 'NOAA Fisheries',
  }),
  fact('How many months is an African elephant pregnant?', 22, {
    unit: 'months',
    source: 'San Diego Zoo Wildlife Alliance',
    note: 'The longest pregnancy of any land mammal.',
  }),
  fact('How many eyes does a honeybee have?', 5, {
    unit: 'eyes',
    source: 'USDA Agricultural Research Service',
    note: 'Two big compound eyes and three small ones on top.',
  }),
  fact('How many teeth does an adult dog have?', 42, {
    unit: 'teeth',
    source: 'American Veterinary Medical Association',
  }),
  fact('How many teeth does an adult cat have?', 30, {
    unit: 'teeth',
    source: 'American Veterinary Medical Association',
  }),
  fact("How many compartments does a cow's stomach have?", 4, {
    unit: 'compartments',
    source: 'Encyclopaedia Britannica',
  }),
  fact("How many bones are in a giraffe's neck?", 7, {
    unit: 'vertebrae',
    source: 'Smithsonian National Zoo',
    note: 'Same as yours, each one just much longer.',
  }),
  fact('About how many flowers do bees visit to make one pound of honey?', 2000000, {
    display: '~2 million',
    source: 'University of Florida IFAS Extension',
  }),
  fact('How many toes does a typical house cat have?', 18, {
    unit: 'toes',
    source: 'Encyclopaedia Britannica',
    note: 'Five on each front paw, four on each back.',
  }),
  fact('How many arms and tentacles does a squid have in total?', 10, {
    unit: 'limbs',
    source: 'Smithsonian Ocean',
  }),
  fact('How many species of bear are there?', 8, {
    unit: 'species',
    source: 'IUCN Bear Specialist Group',
  }),
  fact('How many legs does a butterfly have?', 6, {
    unit: 'legs',
    source: 'Smithsonian',
    note: 'Some look like they have four: their front pair is tiny and tucked up.',
  }),
]);

const sports = trivia('sports', [
  fact('How long is a marathon, in kilometers?', 42.195, {
    unit: 'km',
    source: 'World Athletics',
  }),
  fact('In what year were the first modern Olympic Games held?', 1896, {
    source: 'International Olympic Committee',
    note: 'Athens.',
  }),
  fact('How high is a basketball hoop, in feet?', 10, {
    unit: 'ft',
    source: 'NBA rulebook',
  }),
  fact("How far is the pitcher's mound from home plate, in feet?", 60.5, {
    display: '60 ft 6 in',
    source: 'MLB Official Baseball Rules',
  }),
  fact('How many players are on a rugby union team on the field?', 15, {
    unit: 'players',
    source: 'World Rugby',
  }),
  fact('What is a perfect score in ten-pin bowling?', 300, {
    unit: 'points',
    source: 'United States Bowling Congress',
  }),
  fact('How high is a tennis net at its center, in inches?', 36, {
    unit: 'in',
    source: 'International Tennis Federation',
  }),
  fact("How heavy is a men's Olympic shot put, in kilograms?", 7.26, {
    unit: 'kg',
    source: 'World Athletics',
    note: 'Sixteen pounds.',
  }),
  fact('How wide is a soccer goal, in meters?', 7.32, {
    unit: 'm',
    source: 'IFAB Laws of the Game',
    note: 'Eight yards.',
  }),
  fact('What is the maximum break in snooker?', 147, {
    unit: 'points',
    source: 'World Snooker Tour',
  }),
  fact('How many balls are on the table at the start of a game of eight-ball, cue ball included?', 16, {
    unit: 'balls',
    source: 'World Pool-Billiard Association',
  }),
  fact('In what year was the first FIFA World Cup?', 1930, {
    source: 'FIFA',
    note: 'Uruguay hosted and won.',
  }),
  fact('How long is an NFL field including both end zones, in yards?', 120, {
    unit: 'yards',
    source: 'NFL rulebook',
  }),
  fact('How many minutes of regulation play are in an NBA game?', 48, {
    unit: 'minutes',
    source: 'NBA rulebook',
  }),
  fact('How many numbered sections are on a standard dartboard?', 20, {
    unit: 'sections',
    source: 'World Darts Federation',
  }),
]);

export const ALL_TRIVIA: TriviaCard[] = [
  ...science,
  ...space,
  ...body,
  ...earth,
  ...history,
  ...tech,
  ...music,
  ...food,
  ...everyday,
  ...animals,
  ...sports,
];
