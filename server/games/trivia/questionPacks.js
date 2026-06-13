import { generalTriviaPack1 } from "./packs/generalTriviaPack1.js";
import { newGirlTriviaPack } from "./packs/newGirlTriviaPack.js";
import { popCultureAndMorePack } from "./packs/popCultureAndMorePack.js";
import { quizWhizPack } from "./packs/quizWhizPack.js";
import { scienceTriviaPack } from "./packs/scienceTriviaPack.js";

export const questionPacks = [
  generalTriviaPack1,
  popCultureAndMorePack,
  newGirlTriviaPack,
  scienceTriviaPack,
  quizWhizPack,
  {
    id: "starter-mix",
    title: "Starter Mix",
    description: "Friendly general trivia for quick test rounds.",
    source: "Original starter set",
    status: "vetted",
    difficulty: "easy",
    tags: ["general", "starter"],
    enabledByDefault: true,
    questions: [
      {
        id: "starter-q1",
        prompt: "What planet is known as the Red Planet?",
        choices: [
          { id: "A", text: "Venus" },
          { id: "B", text: "Mars" },
          { id: "C", text: "Jupiter" },
          { id: "D", text: "Mercury" }
        ],
        correctChoiceId: "B"
      },
      {
        id: "starter-q2",
        prompt: "Which instrument has keys, pedals, and strings?",
        choices: [
          { id: "A", text: "Violin" },
          { id: "B", text: "Piano" },
          { id: "C", text: "Flute" },
          { id: "D", text: "Trumpet" }
        ],
        correctChoiceId: "B"
      },
      {
        id: "starter-q3",
        prompt: "How many sides does a hexagon have?",
        choices: [
          { id: "A", text: "5" },
          { id: "B", text: "6" },
          { id: "C", text: "7" },
          { id: "D", text: "8" }
        ],
        correctChoiceId: "B"
      },
      {
        id: "starter-q4",
        prompt: "Which ocean is the largest on Earth?",
        choices: [
          { id: "A", text: "Atlantic" },
          { id: "B", text: "Indian" },
          { id: "C", text: "Pacific" },
          { id: "D", text: "Arctic" }
        ],
        correctChoiceId: "C"
      },
      {
        id: "starter-q5",
        prompt: "What gas do plants absorb from the atmosphere?",
        choices: [
          { id: "A", text: "Oxygen" },
          { id: "B", text: "Nitrogen" },
          { id: "C", text: "Carbon dioxide" },
          { id: "D", text: "Helium" }
        ],
        correctChoiceId: "C"
      }
    ]
  },
  {
    id: "science-nature",
    title: "Science And Nature",
    description: "A light mix of animals, space, weather, and biology.",
    source: "Original local pack",
    status: "draft",
    difficulty: "easy",
    tags: ["science", "nature"],
    enabledByDefault: true,
    questions: [
      {
        id: "science-q1",
        prompt: "What is the closest star to Earth?",
        choices: [
          { id: "A", text: "The Sun" },
          { id: "B", text: "Sirius" },
          { id: "C", text: "Polaris" },
          { id: "D", text: "Vega" }
        ],
        correctChoiceId: "A"
      },
      {
        id: "science-q2",
        prompt: "What part of a plant conducts photosynthesis?",
        choices: [
          { id: "A", text: "Root" },
          { id: "B", text: "Leaf" },
          { id: "C", text: "Seed" },
          { id: "D", text: "Stem" }
        ],
        correctChoiceId: "B"
      },
      {
        id: "science-q3",
        prompt: "What force keeps planets in orbit around the Sun?",
        choices: [
          { id: "A", text: "Friction" },
          { id: "B", text: "Magnetism" },
          { id: "C", text: "Gravity" },
          { id: "D", text: "Electricity" }
        ],
        correctChoiceId: "C"
      },
      {
        id: "science-q4",
        prompt: "What do bees collect from flowers to make honey?",
        choices: [
          { id: "A", text: "Nectar" },
          { id: "B", text: "Sap" },
          { id: "C", text: "Seeds" },
          { id: "D", text: "Leaves" }
        ],
        correctChoiceId: "A"
      },
      {
        id: "science-q5",
        prompt: "What is the main gas in the air we breathe?",
        choices: [
          { id: "A", text: "Oxygen" },
          { id: "B", text: "Carbon dioxide" },
          { id: "C", text: "Hydrogen" },
          { id: "D", text: "Nitrogen" }
        ],
        correctChoiceId: "D"
      }
    ]
  },
  {
    id: "pop-night",
    title: "Pop Night",
    description: "Movies, music, and entertainment questions for casual rounds.",
    source: "Original local pack",
    status: "draft",
    difficulty: "easy",
    tags: ["movies", "music", "culture"],
    enabledByDefault: false,
    questions: [
      {
        id: "pop-q1",
        prompt: "In movie ratings, what does the letter G stand for?",
        choices: [
          { id: "A", text: "General audiences" },
          { id: "B", text: "Guided viewing" },
          { id: "C", text: "Great for kids" },
          { id: "D", text: "Genre film" }
        ],
        correctChoiceId: "A"
      },
      {
        id: "pop-q2",
        prompt: "Which item is commonly used by a DJ to mix music?",
        choices: [
          { id: "A", text: "Turntable" },
          { id: "B", text: "Telescope" },
          { id: "C", text: "Compass" },
          { id: "D", text: "Projector" }
        ],
        correctChoiceId: "A"
      },
      {
        id: "pop-q3",
        prompt: "What do actors read when auditioning for a role?",
        choices: [
          { id: "A", text: "Blueprints" },
          { id: "B", text: "Sides" },
          { id: "C", text: "Receipts" },
          { id: "D", text: "Menus" }
        ],
        correctChoiceId: "B"
      },
      {
        id: "pop-q4",
        prompt: "Which streaming format usually releases episodes as audio?",
        choices: [
          { id: "A", text: "Podcast" },
          { id: "B", text: "Trailer" },
          { id: "C", text: "Storyboard" },
          { id: "D", text: "Subtitle" }
        ],
        correctChoiceId: "A"
      },
      {
        id: "pop-q5",
        prompt: "What is a movie's short promotional video called?",
        choices: [
          { id: "A", text: "Encore" },
          { id: "B", text: "Trailer" },
          { id: "C", text: "Pilot" },
          { id: "D", text: "Playlist" }
        ],
        correctChoiceId: "B"
      }
    ]
  }
];
