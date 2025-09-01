const { readFile, access, constants } = require("fs/promises");

async function readSingleFile(filename) {
  try {
    await access(filename, constants.F_OK);

    // const data = await readFile(filename);
    // return data.toString();

    // const data = await readFile(filename, { encoding: "utf8" });
    // return data;

    return await readFile(filename, { encoding: "utf8" });
  } catch (err) {
    let msg = null;
    if (err.code === "ENOENT") {
      msg = "File does not exist";
    } else {
      msg = "Error reading file:";
    }
    return msg;
  }
}

async function readMultipleFiles(files) {
  const result = await Promise.all(files.map(readSingleFile));
  console.log(result);
}

const filename1 = "file_to_read1.txt";
const filename2 = "file_to_read2.txt";
const invalidFileName = "file_to_r.txt";

(async () => {
  const data1 = await readSingleFile(filename1);
  const data2 = await readSingleFile(invalidFileName);

  console.log("File data", data1);
  console.log("Error: ", data2);
})();

(async () => {
  await readMultipleFiles([filename1, filename2]);
})();
