import { search, checkbox, select, Separator, input } from "@inquirer/prompts";
import ora from "ora";

async function inputPlugin() {
  const answers = await input({
    message: "Enter your name",
    default: "Hamid Shehzad",
    prefill: "tab",
    theme: {
      prefix: "❯",
      spinner: {
        interval: 100,
        frames: ["⠋", "⠙", "⠚", "⠋"],
      },
      style: {
        answer: (text) => `\x1b[32m${text}\x1b[0m`,
        message: (text, status) => {
          const colors = {
            idle: "\x1b[34m",
            done: "\x1b[32m",
            loading: "\x1b[33m",
          };
          return `${colors[status]}${text}\x1b[0m`;
        },
        error: (text) => `\x1b[31m${text}\x1b[0m`,
        defaultAnswer: (text) => `\x1b[36m${text}\x1b[0m`,
      },
      validationFailureMode: "keep",
    },
    validate: (input) => {
      if (input.length < 3) {
        return "Name must be at least 3 characters long";
      }
      return true;
    },
  });

  console.log(answers);
}

async function selectPlugin() {
  const answer = await select({
    message: "Select a package manager",
    choices: [
      {
        name: "npm",
        value: "npm",
        description: "npm is the most popular package manager",
      },
      {
        name: "yarn",
        value: "yarn",
        description: "yarn is an awesome package manager",
      },
      new Separator(),
      {
        name: "jspm",
        value: "jspm",
        disabled: true,
      },
      {
        name: "pnpm",
        value: "pnpm",
        disabled: "(pnpm is not available)",
      },
    ],
    theme: {
      prefix: "❯",
      spinner: {
        interval: 100,
        frames: ["⠋", "⠙", "⠚", "⠋"],
      },
      style: {
        answer: (text) => `\x1b[32m${text}\x1b[0m`,
        message: (text, status) => {
          const colors = {
            idle: "\x1b[34m",
            done: "\x1b[32m",
            loading: "\x1b[33m",
          };
          return `${colors[status]}${text}\x1b[0m`;
        },
        error: (text) => `\x1b[31m${text}\x1b[0m`,
        defaultAnswer: (text) => `\x1b[36m${text}\x1b[0m`,
      },
      validationFailureMode: "keep",
    },
  });

  console.log(answer);
}

async function checkboxPlugin() {
  const answer = await checkbox({
    message: "What is your favourite movie",
    choices: [
      { name: "Inception", value: "inception", checked: true },
      { name: "Interstellar", value: "interstellar" },
      { name: "The Dark Knight", value: "the_dark_knight" },
    ],
    required: true,
    validate: async (answers) => {
      // Validation handled after spinner, so just return true here
      return true;
    },
    theme: {
      prefix: "❯",
      style: {
        answer: (text) => `\x1b[32m${text}\x1b[0m`,
        message: (text, status) => {
          const colors = {
            idle: "\x1b[34m",
            done: "\x1b[32m",
            loading: "\x1b[33m",
          };
          return `${colors[status]}${text}\x1b[0m`;
        },
        error: (text) => `\x1b[31m${text}\x1b[0m`,
        defaultAnswer: (text) => `\x1b[36m${text}\x1b[0m`,
      },
      validationFailureMode: "keep",
    },
  });

  // Clear the console to hide the options
  console.clear();

  // Show spinner after selection
  const spinner = ora("Validating...").start();
  await new Promise((resolve) => setTimeout(resolve, 2000));
  if (answer.length === 0) {
    spinner.fail("You must select at least one movie");
    return;
  }
  spinner.succeed("Validation successful!");
  console.log(answer);
}

async function searchPlugin() {
  // Example array simulating database items
  const databaseItems = [
    {
      name: "express",
      value: "express",
      description: "Fast, unopinionated, minimalist web framework",
    },
    {
      name: "react",
      value: "react",
      description: "A JavaScript library for building user interfaces",
    },
    {
      name: "lodash",
      value: "lodash",
      description: "A modern JavaScript utility library",
    },
    {
      name: "chalk",
      value: "chalk",
      description: "Terminal string styling done right",
    },
    {
      name: "inquirer",
      value: "inquirer",
      description:
        "A collection of common interactive command line user interfaces",
    },
  ];

  const answer = await search({
    message: "Select a package from database",
    source: async (input) => {
      if (!input) return []; // Don't show any options until user types
      const lower = input.toLowerCase();
      return databaseItems.filter(
        (item) =>
          item.name.toLowerCase().includes(lower) ||
          (item.description && item.description.toLowerCase().includes(lower))
      );
    },
  });
  console.log(answer);
}

searchPlugin();
