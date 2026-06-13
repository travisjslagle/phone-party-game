import fs from "node:fs";
import path from "node:path";

const [sourcePath, outputPath] = process.argv.slice(2);

if (!sourcePath || !outputPath) {
  console.error("Usage: node scripts/import-quiz-whiz-pack.mjs <source.txt> <output.js>");
  process.exit(1);
}

const categoryNames = new Set([
  "Entertainment",
  "Science & technology",
  "Art & Culture",
  "History",
  "Nature & Geography",
  "Sports & Leisure",
  "Family friendly"
]);

const choiceIds = ["A", "B", "C", "D"];

function clean(value) {
  return value
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanBullet(value) {
  return clean(value.replace(/^\s*(?:\*\s*)+/, ""));
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function parse(contents) {
  const lines = contents.split(/\r?\n/);
  let category = "";
  const questions = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = clean(lines[index]);

    if (!line) {
      continue;
    }

    if (categoryNames.has(line)) {
      category = line;
      continue;
    }

    if (!line.startsWith("*") || line.includes("________________")) {
      continue;
    }

    const answerLines = lines.slice(index + 1, index + 5);
    const hasFourAnswers = answerLines.length === 4 && answerLines.every((answerLine) => /^\s+\*/.test(answerLine));

    if (!hasFourAnswers) {
      continue;
    }

    const prompt = cleanBullet(line);
    const choices = answerLines.map(cleanBullet);

    if (!prompt || choices.some((choice) => !choice)) {
      continue;
    }

    questions.push({
      category,
      prompt,
      choices
    });

    index += 4;
  }

  return questions;
}

const parsedQuestions = parse(fs.readFileSync(sourcePath, "utf8"));

if (parsedQuestions.length === 0) {
  throw new Error("No questions parsed");
}

const questions = parsedQuestions.map((question, index) => {
  const duplicateCheck = new Set(question.choices.map((choice) => choice.toLowerCase()));

  if (duplicateCheck.size !== question.choices.length) {
    throw new Error(`Duplicate choice in question ${index + 1}: ${question.prompt}`);
  }

  return {
    id: `quiz-whiz-q${String(index + 1).padStart(3, "0")}`,
    prompt: question.prompt,
    category: question.category,
    choices: question.choices.map((text, choiceIndex) => ({
      id: choiceIds[choiceIndex],
      text
    })),
    correctChoiceId: "A"
  };
});

const pack = {
  id: "quiz-whiz",
  title: "Quiz Whiz",
  description: "A broad imported pub-quiz style pack with entertainment, science, culture, history, geography, sports, and family-friendly questions.",
  source: path.basename(sourcePath),
  status: "draft",
  difficulty: "mixed",
  tags: ["general", "quiz-whiz", "entertainment", "science", "history", "geography", "sports"],
  enabledByDefault: false,
  questions
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `export const quizWhizPack = ${JSON.stringify(pack, null, 2)};\n`);

console.log(`Imported ${questions.length} questions to ${outputPath}`);
