const { appendFile, readFile, writeFile } = require("fs/promises");

async function appendToFile(filename, data) {
  try {
    await appendFile(filename, data + "\n");
  } catch (err) {
    console.error("Error appending text:", err.message);
  }
}

async function insertJsonData(filename, newData) {
  try {
    let fileContent;

    try {
      fileContent = await readFile(filename, "utf-8");
    } catch (err) {
      if (err.code === "ENOENT") {
        fileContent = "[]";
      } else {
        throw err;
      }
    }

    let jsonArray = [];
    if (fileContent.trim()) {
      jsonArray = JSON.parse(fileContent);
    }

    if (!Array.isArray(jsonArray)) {
      throw new Error("JSON file is not an array!");
    }

    jsonArray.push(newData);
    await writeFile(filename, JSON.stringify(jsonArray, null, 2));
  } catch (err) {
    console.error("Error inserting JSON data:", err.message);
  }
}

appendToFile("file_to_write1.txt", "My CGPA is 3.70");
insertJsonData("jsonFileTest.json", { name: "Hamid Shehzad", cgpa: 3.7 });
