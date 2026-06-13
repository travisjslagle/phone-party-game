import fs from "node:fs";
import path from "node:path";

const sourcePath = process.argv[2];
const outPath = process.argv[3] || "server/games/trivia/packs/generalTriviaPack1.js";

if (!sourcePath) {
  console.error("Usage: node scripts/import-trivia-pack.mjs <source.txt> [out.js]");
  process.exit(1);
}

const sourceText = fs.readFileSync(sourcePath, "utf8");
const pairs = parsePairs(sourceText);
const questions = pairs.map((pair, index) => buildQuestion(pair, index, pairs));

const output = `export const generalTriviaPack1 = ${JSON.stringify(
  {
    id: "general-trivia-pack-1",
    title: "General Trivia Pack 1",
    description: "Large mixed-category trivia pack imported from local text.",
    source: "Copy of Trivia Pack 1.txt",
    status: "draft",
    difficulty: "mixed",
    tags: ["general", "mixed", "imported"],
    enabledByDefault: false,
    questions
  },
  null,
  2
)};\n`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, output);
console.log(`Wrote ${questions.length} questions to ${outPath}`);

function parsePairs(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && line !== "*");

  const pairs = [];
  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index].match(/^(\d+)\.\s+(.+)$/);
    if (!match) continue;
    const prompt = match[2].trim();
    const answer = lines[index + 1]?.trim();
    if (!answer || answer.match(/^\d+\.\s+/)) continue;
    pairs.push({ prompt, answer });
  }
  return pairs;
}

function buildQuestion(pair, index, allPairs) {
  const correct = cleanAnswer(pair.answer);
  const distractors = chooseDistractors(pair.prompt, correct, allPairs);
  return {
    id: `general-1-q${index + 1}`,
    prompt: pair.prompt,
    choices: [correct, ...distractors].map((text, choiceIndex) => ({
      id: String.fromCharCode(65 + choiceIndex),
      text
    })),
    correctChoiceId: "A"
  };
}

function chooseDistractors(prompt, correct, allPairs) {
  const pools = [
    categoryPool(prompt, correct),
    relatedAnswerPool(prompt, correct, allPairs),
    fallbackPool(correct)
  ];

  const distractors = [];
  for (const pool of pools) {
    for (const candidate of pool) {
      const cleaned = cleanAnswer(candidate);
      if (isUsableDistractor(cleaned, correct, distractors)) {
        distractors.push(cleaned);
      }
      if (distractors.length === 3) return distractors;
    }
  }

  while (distractors.length < 3) {
    distractors.push(`None of these ${distractors.length + 1}`);
  }
  return distractors;
}

function categoryPool(prompt, correct) {
  const lowerPrompt = prompt.toLowerCase();
  const lowerCorrect = correct.toLowerCase();

  if (/\bhorse breed|breed\b/.test(lowerPrompt)) {
    return shuffle(["Appaloosa", "Arabian", "Clydesdale", "Mustang", "Thoroughbred", "Quarter Horse", "Morgan"]);
  }

  if (/\btv show|tv series|television|sitcom|netflix|hbo|max|family guy|simpsons|seinfeld|ghostbusters|doctor who|friends\b/.test(lowerPrompt)) {
    return shuffle(["The Simpsons", "Boardwalk Empire", "Seinfeld", "You", "Family Guy", "Parks and Recreation", "Star Trek", "Arrested Development", "Firefly", "The Orville"]);
  }

  if (/\bking|queen|monarch|emperor\b/.test(lowerPrompt)) {
    return shuffle(["Louis XVI", "Henry VIII", "Napoleon Bonaparte", "Qin Shi Huang", "Augustus", "Elizabeth I", "Queen Elizabeth II"]);
  }

  if (/\bhockey rink|rink\b/.test(lowerPrompt)) {
    return shuffle(["200 feet", "180 feet", "190 feet", "210 feet", "220 feet", "150 feet"]);
  }

  if (/\bconstellation\b/.test(lowerPrompt)) {
    return shuffle(["Ursa Major", "Ursa Minor", "Orion", "Cassiopeia", "Draco", "Cygnus", "Leo"]);
  }

  if (/\bfast food restaurant|fast food\b/.test(lowerPrompt)) {
    return shuffle(["Subway", "McDonald's", "Starbucks", "Taco Bell", "Burger King", "Wendy's", "Domino's"]);
  }

  if (/\bsitcom\b/.test(lowerPrompt)) {
    return shuffle(["The Simpsons", "Seinfeld", "Friends", "Cheers", "Frasier", "The Big Bang Theory", "M*A*S*H"]);
  }

  if (/\balbum\b/.test(lowerPrompt)) {
    return shuffle(["Songs of Innocence", "1989", "Thriller", "Abbey Road", "Future Nostalgia", "Songs in the Key of Life"]);
  }

  if (/\bhighway\b/.test(lowerPrompt)) {
    return shuffle(["US Route 20", "Interstate 90", "US Route 6", "US Route 30", "Interstate 80", "US Route 50"]);
  }

  if (/\bzodiac\b/.test(lowerPrompt)) {
    return shuffle(["The rat", "The ox", "The tiger", "The rabbit", "The dragon", "The snake"]);
  }

  if (/\bnewspaper\b/.test(lowerPrompt)) {
    return shuffle(["The Hartford Courant", "The New York Times", "The Boston Globe", "The Washington Post", "Chicago Tribune"]);
  }

  if (/\bpoker|flush\b/.test(lowerPrompt)) {
    return shuffle(["Five cards of the same suit", "Five cards in sequence", "Three of a kind plus a pair", "Four cards of the same rank", "Two matching pairs"]);
  }

  if (/\bteeth|tooth\b/.test(lowerPrompt)) {
    return shuffle(["Canine teeth", "Incisors", "Molars", "Premolars", "Wisdom teeth"]);
  }

  if (/\bolympic rings\b/.test(lowerPrompt)) {
    return shuffle([
      "Blue, yellow, black, green, and red",
      "Red, white, blue, green, and yellow",
      "Blue, green, purple, orange, and red",
      "Black, white, red, blue, and gold"
    ]);
  }

  if (/\bus president|president\b/.test(lowerPrompt)) {
    return shuffle(["Abraham Lincoln", "Martin Van Buren", "Thomas Jefferson", "John Adams", "Theodore Roosevelt", "James Madison"]);
  }

  if (/\bpoet|author|novel|book|wrote|play\b/.test(lowerPrompt)) {
    return shuffle(["T.S. Eliot", "Lord Byron", "Mary Shelley", "Aldous Huxley", "J.D. Salinger", "Mark Twain", "William Shakespeare", "Jane Austen", "Homer"]);
  }

  if (/\bcomposer|opera|concertos|rhapsody|clair de lune|music notation\b/.test(lowerPrompt)) {
    return shuffle(["Mozart", "Claude Debussy", "George Gershwin", "Johann Sebastian Bach", "Tchaikovsky", "Edward Elgar", "Giuseppe Verdi"]);
  }

  if (/\bpainting|painted|artwork|artist|art movement|painting style|art technique\b/.test(lowerPrompt)) {
    return shuffle(["Leonardo da Vinci", "Vincent van Gogh", "Edvard Munch", "Marc Chagall", "Claude Monet", "Pablo Picasso", "Cubism", "Fauvism", "Chiaroscuro"]);
  }

  if (/\b(constellation|planet|star|ocean|river|desert|mountain|continent|island|trench|plateau|current)\b/.test(lowerPrompt)) {
    return shuffle(["Ursa Major", "Venus", "Mars", "Jupiter", "Saturn", "Pacific Ocean", "Atlantic Ocean", "The Danube", "The Mackenzie River", "Gobi", "Sicily", "Mariana Trench"]);
  }

  if (/\bfast food|restaurant|food|dish|sauce|cheese|bread|beans|fruit|vegetable|dessert|pastry|spread|milk|grain|whiskey|herb\b/.test(lowerPrompt)) {
    return shuffle(["Subway", "McDonald's", "Tarragon", "Barley", "Spinach", "Pinto beans", "Baguette", "Tiramisu", "Éclair", "Vegemite", "Banana", "Gumbo", "Sourdough"]);
  }

  if (/\b(tv show|series|sitcom|netflix|hbo|max|family guy|simpsons|seinfeld|ghostbusters|doctor who|friends)\b/.test(lowerPrompt)) {
    return shuffle(["The Simpsons", "Boardwalk Empire", "Seinfeld", "You", "Family Guy", "Parks and Recreation", "Star Trek", "Arrested Development", "Firefly", "The Orville"]);
  }

  if (/\bmovie|film|disney|pixar|horror|godfather|blade runner|oscars|actor|voiced|played|director\b/.test(lowerPrompt)) {
    return shuffle(["Toy Story", "The Shining", "The Godfather", "Dune", "Titanic", "The Lion King", "Blade Runner", "Tron", "The Truman Show", "Marlon Brando", "Anthony Hopkins", "James Woods"]);
  }

  if (/\bsinger|song|album|grammy|rapper|band|music video|opening theme\b/.test(lowerPrompt)) {
    return shuffle(["Johnny Cash", "U2", "Whitney Houston", "Daft Punk", "Beyoncé", "Billie Eilish", "Silk Sonic", "Bon Jovi", "Kendrick Lamar", "Dua Lipa", "The Beatles"]);
  }

  if (/\bsport|hockey|poker|baseball|golf|olympic|shuttlecock|piste|cricket|ballet\b/.test(lowerPrompt)) {
    return shuffle(["200 feet", "Five cards of the same suit", "Four", "Jack Nicklaus", "Badminton", "Fencing", "Cricket", "On your tip toes", "A flush", "A full house"]);
  }

  if (/\banimal|bird|mammal|insect|dog|cat|fish|creature|jellyfish|crows|flamingos|squid|ostrich|bee\b/.test(lowerPrompt)) {
    return shuffle(["The rat", "The pronghorn", "An owl", "Australian cattle dog", "The hummingbird", "The colossal squid", "Bat", "Tardigrades", "A flamboyance", "A murder", "Smack", "Honeybee"]);
  }

  if (/\belement|chemical|acid|organ|blood|nervous|science|gas|periodic|vitamin|atom|laser|symbol\b/.test(lowerPrompt)) {
    return shuffle(["O Negative", "The parasympathetic nervous system", "Astatine", "Citric acid", "Sulfur", "Pb", "Hydrogen", "Vitamin D", "NaCl", "Democritus"]);
  }

  if (/\bcountry|capital|city|state|settlement|civilization|ancient|culture|monarch|king|emperor|war|revolution\b/.test(lowerPrompt)) {
    return shuffle(["China", "Spain", "Madrid", "Canberra", "Wellington", "Vatican City", "Jamestown", "Ancient Egypt", "Louis XVI", "Qin Shi Huang", "Rome", "Australia", "Seychelles"]);
  }

  if (/\b(year|when|century)\b/.test(lowerPrompt) || /^\d{4}$/.test(correct)) {
    const year = Number(correct.match(/\d{4}/)?.[0]);
    if (Number.isFinite(year)) return shuffle([year - 1, year + 1, year - 5, year + 5, year - 10, year + 10].map(String));
    return shuffle(["1969", "1971", "1984", "1999", "2001", "2012"]);
  }

  if (/\b(how many|number|percentage|value|square root|sum|sides|bases|edges)\b/.test(lowerPrompt) || /^[\d,.]+/.test(correct)) {
    const number = Number(correct.replace(/[^\d.-]/g, ""));
    if (Number.isFinite(number)) {
      return shuffle([number - 1, number + 1, number * 2, Math.max(1, Math.round(number / 2)), number + 10].map(formatLike(correct)));
    }
    return shuffle(["8", "10", "12", "16", "24", "100"]);
  }

  if (/\b(capital|city|where|country|continent|island|ocean|river|desert|mountain|state)\b/.test(lowerPrompt)) {
    return shuffle([
      "Paris",
      "Rome",
      "Madrid",
      "Berlin",
      "Tokyo",
      "Canada",
      "Brazil",
      "Australia",
      "Atlantic Ocean",
      "Indian Ocean",
      "The Nile River",
      "Sahara Desert",
      "Mount Everest"
    ]);
  }

  if (/\b(who|author|wrote|composed|painted|voiced|played|directed|singer|actor|artist|president|king|emperor|philosopher)\b/.test(lowerPrompt)) {
    return shuffle([
      "William Shakespeare",
      "Leonardo da Vinci",
      "George Gershwin",
      "Steven Spielberg",
      "Tom Hanks",
      "Meryl Streep",
      "Albert Einstein",
      "Abraham Lincoln",
      "Beyoncé",
      "Elton John",
      "Mozart",
      "Mark Twain"
    ]);
  }

  if (/\b(movie|film|tv|series|sitcom|show|musical|song|album|broadway|netflix|hbo|disney|mcu|video game|game)\b/.test(lowerPrompt)) {
    return shuffle([
      "The Simpsons",
      "Seinfeld",
      "Star Wars",
      "The Godfather",
      "The Lion King",
      "Hamilton",
      "Dune",
      "The Shining",
      "Friends",
      "Halo",
      "Toy Story",
      "The Beatles"
    ]);
  }

  if (/\b(animal|bird|mammal|insect|dog|cat|fish|creature|cactus|flower|fruit|vegetable|herb|food|dish|cheese|beans|bread|milk)\b/.test(lowerPrompt)) {
    return shuffle([
      "Hummingbird",
      "Elephant",
      "Kangaroo",
      "Penguin",
      "Honeybee",
      "Banana",
      "Tomato",
      "Spinach",
      "Garlic",
      "Barley",
      "Pinto beans",
      "Baguette"
    ]);
  }

  if (/\b(element|chemical|acid|organ|blood|nervous|science|planet|star|volcano|gas|periodic|vitamin)\b/.test(lowerPrompt)) {
    return shuffle([
      "Hydrogen",
      "Oxygen",
      "Nitrogen",
      "Sulfur",
      "Citric acid",
      "The kidneys",
      "Jupiter",
      "Saturn",
      "Vitamin D",
      "Gravity",
      "NaCl",
      "Astatine"
    ]);
  }

  if (lowerCorrect.includes("river")) return shuffle(["The Nile River", "The Amazon River", "The Mississippi River", "The Danube"]);
  if (lowerCorrect.includes("ocean")) return shuffle(["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Southern Ocean"]);
  return [];
}

function relatedAnswerPool(prompt, correct, allPairs) {
  const keywords = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 4);

  return shuffle(
    allPairs
      .filter((pair) => cleanAnswer(pair.answer).toLowerCase() !== correct.toLowerCase())
      .map((pair) => ({
        answer: pair.answer,
        score: keywords.filter((word) => pair.prompt.toLowerCase().includes(word)).length
      }))
      .sort((a, b) => b.score - a.score)
      .map((item) => item.answer)
  );
}

function fallbackPool(correct) {
  return shuffle([
    "Rome",
    "China",
    "Australia",
    "The Pacific Ocean",
    "William Shakespeare",
    "Albert Einstein",
    "The Simpsons",
    "Leonardo da Vinci",
    "Japan",
    "France",
    "Mars",
    "Banana",
    "Cricket",
    "Toy Story"
  ]).filter((candidate) => candidate.toLowerCase() !== correct.toLowerCase());
}

function isUsableDistractor(candidate, correct, chosen) {
  if (!candidate || candidate.length > 80) return false;
  const normalized = candidate.toLowerCase();
  const normalizedCorrect = correct.toLowerCase();
  return (
    normalized !== normalizedCorrect &&
    !normalized.includes(normalizedCorrect) &&
    !normalizedCorrect.includes(normalized) &&
    !chosen.some((item) => item.toLowerCase() === normalized)
  );
}

function cleanAnswer(answer) {
  return answer.replace(/^the\s+/i, "The ").trim();
}

function formatLike(original) {
  return (value) => {
    if (original.includes("%")) return `${value}%`;
    if (original.toLowerCase().includes("feet")) return `${value} feet`;
    if (original.toLowerCase().includes("square")) return `${value} square units`;
    return String(value);
  };
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}
