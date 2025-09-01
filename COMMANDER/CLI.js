#!/usr/bin/env node
import { Command } from "commander";
import chalk from "chalk";
import inquirer from "inquirer";

const program = new Command();

function displayError(message) {
  console.error(chalk.red.bold(`Error: ${message}`));
  process.exit(1);
}

const validTypes = ["default", "special", "custom"];
program
  .name("my-cli")
  .description("A CLI application built with commander.js")
  .version("1.0.0")
  .option("-d,--debug", "output extra debugging information")
  .option("-f", "--file <path>", "specify the file to process")
  .option("-t,--timeout <seconds>", "specify the timeout in seconds", "60")
  .option("-v, --verbose", "enable verbose output");

program
  .command("list")
  .description("List all items")
  .option("-a,--all", "list all items, including hidden ones")
  .action((options) => {
    console.log("Listing items...");
    if (options.all) {
      console.log("Including hidden items");
    }
  });

program
  .command("create <name>")
  .description("Create a new item")
  .option("-t, --type <type>", "specify the item type", "default")
  .action((name, options) => {
    if (name.length < 3) {
      displayError("Error: The item name must be at least 3 characters long");
      process.exit(1);
    }
    if (!validTypes.includes(options.type)) {
      displayError(
        `Error: Invalid type ${options.type}. Allowed types: ${validTypes.join(
          ", "
        )}`
      );
      process.exit(1);
    }
    console.log(
      chalk.green(`Creating item "${name}" of type "${options.type}"`)
    );
  });

program
  .command("build")
  .description("Create aa new item with interactive input")
  .action(async () => {
    const answers = await inquirer.prompt([
      {
        type: "input",
        name: "name",
        message: "Enter the item name: ",
        validate: (input) =>
          input.length >= 3
            ? true
            : "The name must be at least 3 charcters long",
      },
      {
        type: "list",
        name: "type",
        message: "Select the item type:",
        choices: ["default", "special", "custom"],
      },
    ]);
    console.log(
      chalk.green.bold.italic(
        `Successfully created item "${answers.name}" of type "${answers.type}"`
      )
    );
  });
program.parse();

const options = program.opts();
if (options.debug) {
  console.log("Debug mode is enabled");
  console.log("Options:", options);
}
