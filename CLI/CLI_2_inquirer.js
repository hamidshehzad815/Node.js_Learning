import inquirer from "inquirer";

function simpleInput() {
  inquirer
    .prompt([
      {
        name: "favMovie",
        message: "What is your favorite movie?",
      },
    ])
    .then((answers) => {
      console.info(answers.favMovie);
    });
}

function inputWithDefault() {
  inquirer
    .prompt([
      {
        name: "favMovie",
        message: "What is your favorite movie?",
        default: "Equalizer",
      },
    ])
    .then((answers) => {
      console.info(answers.favMovie);
    });
}

function multipleInput() {
  inquirer
    .prompt([
      {
        name: "favMovie",
        message: "What is your favourite movie?",
      },
      {
        name: "part",
        message: "Which part?",
      },
    ])
    .then((answers) => {
      console.log(answers);
    });
}

function withOption() {
  inquirer
    .prompt([
      {
        type: "list",
        name: "favMovie",
        message: "What is your movie",
        choices: ["equalizer", "project power", "infinity"],
      },
    ])
    .then((answers) => {
      console.log(answers);
    });
}

function rawList() {
  inquirer
    .prompt([
      {
        type: "rawlist",
        name: "favMovie",
        message: "What is your favourite movie",
        choices: ["equalizer 1", "equalizer 2"],
      },
    ])
    .then((answers) => {
      console.log(answers);
    });
}

function checkbox() {
  inquirer
    .prompt([
      {
        type: "checkbox",
        name: "reptiles",
        message: "Which reptiles do you love?",
        choices: ["Alligators", "Snakes", "Turtles", "Lizards"],
      },
    ])
    .then((answers) => {
      console.info("Answer:", answers.reptiles);
    });
}

function password() {
  inquirer
    .prompt([
      {
        type: "password",
        name: "secret",
        message: "Tell me a secret",
        mask: "*",
      },
    ])
    .then((answers) => {
      // Displaying the password for debug purposes only.
      console.info("Answer:", answers.secret);
    });
}

function editor() {
  inquirer
    .prompt([
      {
        type: "editor",
        name: "story",
        message: "Tell me a story, a really long one!",
      },
    ])
    .then((answers) => {
      console.info("Answer:", answers.story);
    });
}

// simpleInput();
// inputWithDefault();
// multipleInput();
// withOption();
// rawList();
// checkbox();
// password();
editor();
