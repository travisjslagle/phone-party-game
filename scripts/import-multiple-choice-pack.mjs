import fs from "node:fs";
import path from "node:path";

const [sourcePath, outputPath] = process.argv.slice(2);

if (!sourcePath || !outputPath) {
  console.error("Usage: node scripts/import-multiple-choice-pack.mjs <source.txt> <output.js>");
  process.exit(1);
}

const choiceIds = ["A", "B", "C", "D"];

const correctOptionIndexes = [
  2, 1, 3, 1, 2,
  2, 3, 2, 3, 1,
  1, 2, 2, 2, 3,
  3, 2, 2, 3, 1,
  2, 3, 1, 2, 1,
  2, 1, 2, 1, 3,
  2, 3, 2, 1, 1,
  1, 2, 1, 3, 1,
  3, 3, 1, 2, 3,
  2, 2, 1, 2, 3,
  2, 1, 1, 2, 2,
  1, 2, 2, 2, 3,
  2, 1, 2, 3, 2,
  2, 1, 1, 2, 3,
  3, 2, 1, 1, 2,
  1, 2, 3, 1, 2,
  2, 1, 3, 2, 1,
  1, 2, 2, 1, 1,
  1, 1, 1, 2, 2,
  1, 2, 2, 1, 3
];

const distractorPools = [
  {
    match: /pop culture/i,
    answers: ["Argentina vs Germany", "Eclipse", "Lionel Messi", "2008", "Liam Payne", "Selena Gomez"]
  },
  {
    match: /world history/i,
    answers: ["King George III", "The Byzantine Empire", "Peru", "West Pakistan", "Sweden"]
  },
  {
    match: /us history/i,
    answers: ["1775", "Italy", "Theodore Roosevelt", "2013", "19th"]
  },
  {
    match: /us geography/i,
    answers: ["Charleston", "Lake Erie", "North Dakota", "Empire State Building", "Nevada"]
  },
  {
    match: /world geography/i,
    answers: ["Russia", "Dublin", "Italy", "Chile", "Taipei 101, Taiwan"]
  },
  {
    match: /movies/i,
    answers: ["Scotland", "Steven Spielberg", "Chloe", "Titanic", "Hans"]
  },
  {
    match: /musicians/i,
    answers: ["Coldplay", "Wannabe", "5", "Nicole Scherzinger", "Never Say Never"]
  },
  {
    match: /inventions/i,
    answers: ["1906", "Alexander Graham Bell", "Egypt", "Thomas Newcomen", "2006"]
  },
  {
    match: /sports/i,
    answers: ["19", "Italy", "Chicago Bulls", "Detroit Red Wings", "25 miles"]
  },
  {
    match: /science/i,
    answers: ["Galileo Galilei", "Earth", "Argon", "B Positive", "Beriberi"]
  },
  {
    match: /2010s/i,
    answers: ["Princess Charlotte", "Thailand", "HIV/AIDS", "Climate action", "Frozen"]
  },
  {
    match: /2000s/i,
    answers: ["1999", "Hillary Clinton", "B'Day", "New York", "The Incredible Hulk"]
  },
  {
    match: /90's/i,
    answers: ["Will Smith", "Encore", "Harvard", "Sega Genesis", "Keri Russell"]
  },
  {
    match: /80's/i,
    answers: ["Matthew Broderick", "1979", "Goldie Hawn", "Royal Rumble", "Pretty in Pink"]
  },
  {
    match: /disney/i,
    answers: ["A Bug's Life", "Atlantica", "Door technician", "The Bayou Bistro", "A crab"]
  },
  {
    match: /marvel/i,
    answers: ["Clint Barton", "Nicholas Hoult", "Wanda Maximoff", "Titan", "Pietro and Erik"]
  },
  {
    match: /grey/i,
    answers: ["Izzie", "April", "Spleen", "Richard", "Cardiothoracic surgeon"]
  },
  {
    match: /office/i,
    answers: ["Phyllis", "David", "Mose", "Kevin", "She lost a client file"]
  },
  {
    match: /friends/i,
    answers: ["Santa Claus", "Rachel", "Her sister Ursula", "Dina", "Chanel"]
  },
  {
    match: /game of thrones/i,
    answers: ["Longsword", "Tyrion Lannister", "Summer", "Varys", "Needle"]
  }
];

const fallbackDistractors = [
  "Tom Hanks",
  "London",
  "1998",
  "The Beatles",
  "Australia",
  "New York City"
];

function cleanLine(line) {
  return line
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function pickDistractor(section, options, sectionQuestionIndex) {
  const existing = new Set(options.map(normalize));
  const sectionPool = distractorPools.filter((pool) => pool.match.test(section)).at(-1)?.answers ?? [];
  const orderedPool = [
    ...sectionPool.slice(sectionQuestionIndex),
    ...sectionPool.slice(0, sectionQuestionIndex),
    ...fallbackDistractors
  ];
  const candidate = orderedPool.find((answer) => !existing.has(normalize(answer)));

  if (!candidate) {
    throw new Error(`No unique distractor available for ${section}`);
  }

  return candidate;
}

function parseQuestions(contents) {
  const lines = contents
    .split(/\r?\n/)
    .map(cleanLine)
    .filter(Boolean);

  let section = "";
  const questions = [];

  for (let index = 0; index < lines.length;) {
    const line = lines[index];
    const numbered = line.match(/^(\d+)\.\s+(.+)$/);

    if (!numbered) {
      section = line;
      index += 1;
      continue;
    }

    if (!section) {
      throw new Error(`Question found before section heading: ${line}`);
    }

    const optionLines = lines.slice(index + 1, index + 4);
    if (optionLines.length < 3 || optionLines.some((optionLine) => !/^\d+\.\s+/.test(optionLine))) {
      throw new Error(`Expected three answer choices after: ${line}`);
    }

    questions.push({
      section,
      prompt: numbered[2],
      options: optionLines.map((optionLine) => optionLine.replace(/^\d+\.\s+/, ""))
    });

    index += 4;
  }

  return questions;
}

const contents = fs.readFileSync(sourcePath, "utf8");
const parsedQuestions = parseQuestions(contents);

if (parsedQuestions.length !== correctOptionIndexes.length) {
  throw new Error(`Expected ${correctOptionIndexes.length} questions, parsed ${parsedQuestions.length}`);
}

const sectionQuestionCounts = new Map();
const questions = parsedQuestions.map((question, index) => {
  const correctOptionIndex = correctOptionIndexes[index] - 1;
  const sectionQuestionIndex = sectionQuestionCounts.get(question.section) ?? 0;
  sectionQuestionCounts.set(question.section, sectionQuestionIndex + 1);
  const extraDistractor = pickDistractor(question.section, question.options, sectionQuestionIndex);
  const choices = [...question.options, extraDistractor].map((text, choiceIndex) => ({
    id: choiceIds[choiceIndex],
    text
  }));

  return {
    id: `pop-culture-and-more-q${String(index + 1).padStart(3, "0")}`,
    prompt: question.prompt,
    category: question.section.replace(/\s*Trivia Questions?$/i, "").replace(/\s*Trivia$/i, ""),
    choices,
    correctChoiceId: choiceIds[correctOptionIndex]
  };
});

const pack = {
  id: "pop-culture-and-more",
  title: "Pop Culture And More",
  description: "A broad imported mix of pop culture, history, geography, movies, TV, sports, science, and fandom trivia.",
  source: path.basename(sourcePath),
  status: "draft",
  difficulty: "mixed",
  tags: ["pop-culture", "history", "geography", "movies", "music", "sports", "tv"],
  enabledByDefault: false,
  questions
};

const moduleSource = `export const popCultureAndMorePack = ${JSON.stringify(pack, null, 2)};\n`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, moduleSource);

console.log(`Imported ${questions.length} questions to ${outputPath}`);
