import chalk from "chalk";
import inquirer from "inquirer";
import ora from "ora";
import figlet from "figlet";
import cliProgress from "cli-progress";

// ✅ Global helper functions
async function runSpinner(
  message,
  spinnerType = "dots",
  color = "blue",
  duration = 500
) {
  const spinner = ora({
    text: chalk.blue(message),
    spinner: spinnerType,
    color,
  }).start();

  await new Promise((resolve) => setTimeout(resolve, duration));
  return spinner;
}

async function runProgressBar(
  message,
  steps = 5,
  stepDelay = 300,
  spinner = null
) {
  process.stdout.write("\n"); // Print a new line before progress bar
  spinner?.stop();
  const bar = new cliProgress.SingleBar({
    format:
      chalk.cyan(message) +
      " |" +
      chalk.green("{bar}") +
      `| {percentage}% || {value}/{total}`,
    barCompleteChar: "\u2588",
    barIncompleteChar: "\u2591",
    hideCursor: true,
  });

  bar.start(100, 0);

  const increment = 100 / steps;
  for (let i = 0; i <= 100; i += increment) {
    await new Promise((resolve) => setTimeout(resolve, stepDelay));
    bar.update(i);
  }
  bar.stop();
  process.stdout.write("\n");
}

class User {
  constructor() {
    this.users = [];
    this.title = 1;
  }

  async printTitle() {
    figlet("Welcome To User Management", (err, data) => {
      if (err) {
        console.log("Error generating title");
        return;
      }
      console.log(chalk.blue(data));
    });
  }

  clearScreen() {
    process.stdout.write("\x1Bc");
  }

  async getUserChoice() {
    if (this.title === 1) {
      this.printTitle();
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await inquirer.prompt([
        {
          type: "input",
          name: "continue",
          message: chalk.cyan("Press Enter to continue..."),
        },
      ]);
      this.title--;
    } else this.clearScreen();

    inquirer
      .prompt([
        {
          type: "list",
          name: "action",
          message: chalk.cyan("Enter your choice"),
          choices: ["Add User", "View Users", "Exit"],
        },
      ])
      .then((answers) => {
        if (answers.action === "Add User") {
          this.addUser();
        } else if (answers.action === "View Users") {
          this.viewUsers();
        } else {
          this.exit();
        }
      });
  }

  async addUser() {
    this.clearScreen();
    inquirer
      .prompt([
        {
          type: "input",
          name: "name",
          message: chalk.green("Enter your name"),
          validate: (input) => {
            if (input.trim() === "") {
              return chalk.red("Name is required");
            } else if (input.length < 3) {
              return chalk.red("Name must be at least 3 characters long");
            }
            return true;
          },
        },
        {
          type: "input",
          name: "age",
          message: chalk.green("Enter your age"),
          validate: (input) => {
            const age = parseInt(input);
            if (isNaN(age)) {
              return chalk.red("Age must be a number");
            } else if (age < 0) {
              return chalk.red("Age must be a positive number");
            }
            return true;
          },
        },
        {
          type: "list",
          name: "favMovie",
          message: chalk.green("Which is your favourite movie"),
          choices: ["The cage", "Equalizer 1", "Equalizer 2"],
        },
      ])
      .then(async (answers) => {
        const spinner = await runSpinner("Storing user...", "star");

        await runProgressBar("Progress", 5, 300, spinner);

        this.users.push(answers);
        spinner.succeed(chalk.green("User stored successfully"));
        setTimeout(() => this.getUserChoice(), 1000);
      });
  }

  async viewUsers() {
    this.clearScreen();
    const spinner = await runSpinner("Loading Users...", "line");

    await runProgressBar("Loading", 4, 300, spinner);

    console.table(this.users);
    await inquirer.prompt([
      {
        type: "input",
        name: "continue",
        message: chalk.cyan("Press Enter to continue..."),
      },
    ]);
    this.getUserChoice();
  }

  exit() {
    this.clearScreen();
    console.log(chalk.yellow("Exiting..."));
    process.exit(0);
  }
}

const userInstance = new User();
userInstance.getUserChoice();
