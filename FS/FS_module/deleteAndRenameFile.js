const { unlink, rename } = require("fs/promises");

async function renameFile(from, to) {
  try {
    await rename(from, to);
    console.log(`Renamed ${from} to ${to}`);
  } catch (error) {
    console.error(`Error renaming file: ${error.message}`);
  }
}

async function deleteFile(filename) {
  try {
    await unlink(filename);
    console.log(`Deleted ${filename}`);
  } catch (error) {
    console.error(`Error deleting file: ${error.message}`);
  }
}

renameFile("file_to_read1.txt", "file_to_read3.txt");
deleteFile("file_to_delete.txt");
