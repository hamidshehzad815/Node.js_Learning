import readline from "readline";

function processInput() {
  process.stdin.on("data", function (data) {
    console.log("Received data: " + data);
    process.exit();
  });
}

function data_end() {
  let chunks = "";
  process.stdin.on("data", function (data) {
    chunks += data;
    console.log(chunks);
  });

  process.stdin.on("end", function () {
    console.log("your input:\n" + chunks);
    process.exit();
  });
}

function rl_input() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question("Please enter your input: ", (answer) => {
    console.log(`Your input: ${answer}`);
    rl.close();
  });
}

function rl_input_av() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: ">",
  });

  rl.prompt();

  rl.on("line", (line) => {
    if (line === "exit") {
      console.log("Exiting...");
      rl.close();
    } else {
      console.log(`Your input: ${line}`);
      rl.prompt();
    }
  }).on("close", () => {
    console.log("Goodbye!");
  });
}

// processInput(); //end on enter -- one line
// data_end();
// rl_input();
rl_input_av();
