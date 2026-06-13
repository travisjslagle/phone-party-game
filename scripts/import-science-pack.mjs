import fs from "node:fs";
import path from "node:path";

const [sourcePath, outputPath] = process.argv.slice(2);

if (!sourcePath || !outputPath) {
  console.error("Usage: node scripts/import-science-pack.mjs <source.txt> <output.js>");
  process.exit(1);
}

const choiceIds = ["A", "B", "C", "D"];

const correctAnswers = [
  "Jupiter", "The cheetah", "Crust, mantle, and core", "118", "An omnivore",
  "Meteorology", "Seven", "Mycology", "Hydrogen", "Dormant",
  "Uranium", "Count its growth rings", "Magma", "The United States", "Charles Darwin",
  "No, the Sun is much larger but much farther away", "Oxygen", "Zero", "Radiation", "Oxygen, carbon, hydrogen, and nitrogen",
  "Antarctica", "About 8 minutes and 20 seconds", "Pumice", "At least six months", "Hemoglobin",
  "Seashells", "Fission", "The Mohs scale", "Sublimation", "Water",
  "Oxygen", "Einsteinium", "Oganesson", "Minus 40 degrees", "1912",
  "Noble gases", "Fe", "1901", "Quarks", "Carbon",
  "Antoine-Laurent Lavoisier", "Chlorine", "Isotopes",
  "About 800 years", "At least a billion trillion", "Blue", "About 515,000 mph", "About 230 million years", "Venus",
  "Mercury and Venus", "Approximately 4.6 billion years ago", "Slightly lemon-shaped", "One full orbit", "Uranus",
  "About nine years", "More than 356 billion years", "About 90 minutes", "Sally Ride", "Mars and Jupiter",
  "Venus", "238,855 miles",
  "110 feet 17 inches", "The emu", "Bison", "The mosquito", "Brine shrimp",
  "About 15 minutes", "A flamboyance", "A cow", "The glass sponge", "The Etruscan shrew",
  "Seven",
  "About 71%", "About 96.5%", "Glaciers and ice caps", "More than 96%", "Evaporation from oceans and other surface water",
  "About 40 times the atmosphere's water content", "About one week", "About 50 gallons", "7", "About 62.4 pounds per cubic foot near freezing",
  "Challenger Deep in the Mariana Trench", "Three Gorges Dam", "Skin", "Rhnull", "About 1.2 to 1.5 gallons",
  "Jonas Salk and Albert Sabin", "206 to 213 bones", "The liver", "30,000", "2,000 to 10,000",
  "About 5 feet", "About 7 pounds", "Deoxyribonucleic acid", "Bile", "Four",
  "Smallpox", "33", "The palms of the hands and soles of the feet"
];

const decoys = [
  ["Saturn", "Neptune", "Earth"],
  ["The pronghorn", "The lion", "The grey wolf"],
  ["Lithosphere, asthenosphere, and mantle", "Core, magma, and crust", "Plate, mantle, and atmosphere"],
  ["108", "120", "92"],
  ["A herbivore", "A detritivore", "A carnivore"],
  ["Climatology", "Geology", "Hydrology"],
  ["Six", "Eight", "Nine"],
  ["Botany", "Phycology", "Lichenology"],
  ["Helium", "Oxygen", "Carbon"],
  ["Extinct", "Active", "Seismic"],
  ["Plutonium", "Thorium", "Radium"],
  ["Measure its height", "Count its branches", "Test its sap"],
  ["Lava", "Basalt", "Obsidian"],
  ["Canada", "Australia", "Argentina"],
  ["Gregor Mendel", "Alfred Wegener", "Isaac Newton"],
  ["Yes, they are nearly identical", "No, the Moon is larger", "Only during a solar eclipse"],
  ["Hydrogen", "Nitrogen", "Carbon dioxide"],
  ["Five", "Hundreds", "One long cartilage bone"],
  ["Air pressure", "Earthquakes", "Magnetism"],
  ["Calcium, iron, sodium, and potassium", "Carbon, helium, oxygen, and neon", "Nitrogen, silicon, magnesium, and sulfur"],
  ["The Sahara", "The Gobi", "The Arabian Desert"],
  ["About 8 seconds", "About 43 minutes", "About 24 hours"],
  ["Basalt", "Granite", "Shale"],
  ["About three seconds", "About one week", "About one month"],
  ["Melanin", "Keratin", "Myoglobin"],
  ["Fossils", "Butterflies", "Coral"],
  ["Fusion", "Ionization", "Sublimation"],
  ["The Richter scale", "The Beaufort scale", "The Kelvin scale"],
  ["Condensation", "Deposition", "Evaporation"],
  ["Hydrogen peroxide", "Ozone", "Ammonia"],
  ["Silicon", "Aluminum", "Iron"],
  ["Curium", "Fermium", "Bohrium"],
  ["Tennessine", "Nihonium", "Livermorium"],
  ["Zero degrees", "Minus 32 degrees", "100 degrees"],
  ["1869", "1898", "1927"],
  ["Halogens", "Alkali metals", "Lanthanides"],
  ["Ir", "In", "I"],
  ["1895", "1910", "1921"],
  ["Leptons", "Bosons", "Neutrinos"],
  ["Silicon", "Graphite", "Quartz"],
  ["Dmitri Mendeleev", "Robert Boyle", "Marie Curie"],
  ["Fluorine", "Bromine", "Iodine"],
  ["Ions", "Allotropes", "Molecules"],
  ["About 80 years", "About 80,000 years", "About 8 million years"],
  ["About 100 billion", "About one million", "About one quadrillion"],
  ["Red", "White", "Green"],
  ["About 67,000 mph", "About 250,000 mph", "About 1.3 million mph"],
  ["About 23 million years", "About 2.3 million years", "About 4.6 billion years"],
  ["Mercury", "Mars", "Jupiter"],
  ["Earth and Mars", "Mars and Jupiter", "Venus and Mars"],
  ["Approximately 13.8 billion years ago", "Approximately 65 million years ago", "Approximately 1 billion years ago"],
  ["Perfectly spherical", "Flat on one side", "Shaped like an egg"],
  ["About ten full orbits", "No full orbits yet", "More than 50 full orbits"],
  ["Neptune", "Saturn", "Mars"],
  ["About nine months", "About ninety years", "About nine centuries"],
  ["About 4.2 million years", "About 356 thousand years", "About 3.56 billion years"],
  ["About 12 hours", "About 24 hours", "About 45 minutes"],
  ["Mae Jemison", "Valentina Tereshkova", "Christa McAuliffe"],
  ["Earth and Mars", "Jupiter and Saturn", "Venus and Earth"],
  ["Mars", "Mercury", "Neptune"],
  ["93 million miles", "186,000 miles", "1.3 million miles"],
  ["98 feet 4 inches", "121 feet 2 inches", "87 feet 6 inches"],
  ["The kangaroo", "The dingo", "The cassowary"],
  ["Moose", "Grizzly bear", "Elk"],
  ["The crocodile", "The shark", "The hippopotamus"],
  ["Tiny jellyfish", "Baby horseshoe crabs", "Microscopic clams"],
  ["About 3 minutes", "About 30 minutes", "About 1 hour"],
  ["A colony", "A parade", "A rookery"],
  ["A sow", "A mare", "A ewe"],
  ["The bowhead whale", "The Galapagos tortoise", "The Greenland shark"],
  ["The bumblebee bat", "The pygmy mouse lemur", "The least weasel"],
  ["Five", "Twelve", "Twenty-one"],
  ["About 51%", "About 84%", "About 62%"],
  ["About 71%", "About 89%", "About 99.9%"],
  ["Underground aquifers", "The Great Lakes", "Rivers and streams"],
  ["About 71%", "About 50%", "About 85%"],
  ["Plant transpiration alone", "Volcanic steam", "Melting glaciers"],
  ["About 4 times", "About 400 times", "About once"],
  ["About one day", "About one month", "About one year"],
  ["About 5 gallons", "About 500 gallons", "About 12 gallons"],
  ["5", "9", "14"],
  ["About 8.3 pounds per gallon", "About 100 pounds per cubic foot", "About 10 pounds per pint"],
  ["The Tonga Trench", "The Puerto Rico Trench", "The Java Trench"],
  ["Hoover Dam", "Itaipu Dam", "Grand Coulee Dam"],
  ["The liver", "The lungs", "The brain"],
  ["AB negative", "O negative", "Bombay phenotype"],
  ["About half a gallon", "About 5 gallons", "About 10 quarts"],
  ["Louis Pasteur and Robert Koch", "Edward Jenner and Alexander Fleming", "Marie Curie and Jonas Salk"],
  ["180 to 190 bones", "300 bones", "150 bones"],
  ["The heart", "The kidneys", "The pancreas"],
  ["3,000", "300,000", "3 million"],
  ["500 to 1,000", "20,000 to 30,000", "50,000 to 75,000"],
  ["About 2 feet", "About 12 feet", "About 20 feet"],
  ["About 5 pounds", "About 9 pounds", "About 12 pounds"],
  ["Dynamic nuclear acid", "Deoxygenated natural acid", "Double nucleotide array"],
  ["Insulin", "Pepsin", "Adrenaline"],
  ["Two", "Three", "Five"],
  ["Rabies", "Polio", "Measles"],
  ["24", "26", "40"],
  ["The forehead and scalp", "The armpits", "The back of the neck"]
];

function clean(value) {
  return value.replace(/\s+/g, " ").trim();
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function parse(contents) {
  const lines = contents.split(/\r?\n/).map(clean).filter(Boolean);
  let category = "";
  const questions = [];

  for (let index = 0; index < lines.length; index += 1) {
    const questionMatch = lines[index].match(/^(\d+)\.\s+Question:\s+(.+)$/);

    if (!questionMatch) {
      category = lines[index];
      continue;
    }

    const answerLine = lines[index + 1] ?? "";
    if (!answerLine.startsWith("Answer: ")) {
      throw new Error(`Missing answer after question ${questionMatch[1]}`);
    }

    questions.push({
      number: Number(questionMatch[1]),
      category,
      prompt: questionMatch[2],
      sourceAnswer: answerLine.replace(/^Answer:\s+/, "")
    });
    index += 1;
  }

  return questions;
}

const parsedQuestions = parse(fs.readFileSync(sourcePath, "utf8"));

if (parsedQuestions.length !== correctAnswers.length || parsedQuestions.length !== decoys.length) {
  throw new Error(`Parsed ${parsedQuestions.length}; expected ${correctAnswers.length} answers and ${decoys.length} decoy sets`);
}

const questions = parsedQuestions.map((question, index) => {
  const choiceTexts = [correctAnswers[index], ...decoys[index]];
  const duplicateCheck = new Set(choiceTexts.map((value) => value.toLowerCase()));

  if (duplicateCheck.size !== choiceTexts.length) {
    throw new Error(`Duplicate choice in question ${question.number}`);
  }

  return {
    id: `science-import-q${String(question.number).padStart(3, "0")}`,
    prompt: question.prompt,
    category: question.category,
    choices: choiceTexts.map((text, choiceIndex) => ({
      id: choiceIds[choiceIndex],
      text
    })),
    correctChoiceId: "A"
  };
});

const pack = {
  id: "science-import-pack",
  title: "Science Trivia Pack",
  description: "A broad science pack covering space, chemistry, animals, water, Earth science, and the human body.",
  source: path.basename(sourcePath),
  status: "draft",
  difficulty: "mixed",
  tags: ["science", "space", "chemistry", "animals", "water", "human-body"],
  enabledByDefault: false,
  questions
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `export const scienceTriviaPack = ${JSON.stringify(pack, null, 2)};\n`);

console.log(`Imported ${questions.length} questions to ${outputPath}`);
