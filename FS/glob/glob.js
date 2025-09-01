import { glob } from "glob";

async function findExtFiles(ext) {
  const filesFound = await glob("*.js");
  console.log(filesFound);
}

function directoryFiles(error, jsonFilesInDirectory) {
  if (error) {
    console.error(error);
    return;
  }
  console.log(jsonFilesInDirectory);
}

glob("**/*.json", directoryFiles);
