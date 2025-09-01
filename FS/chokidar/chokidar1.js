import chokidar from "chokidar";
import { appendFile } from "fs/promises";

// chokidar.watch(".").on("all", (event, path) => {
//   console.log(event, path);
// });

const watcher = chokidar.watch(".");

async function updateLogs(log) {
  try {
    await appendFile("logs.txt", log + "\n");
  } catch (err) {
    console.log(err.message);
  }
}

watcher.on("add", (path) => {
  const msg = `${path} file added`;
  updateLogs(msg);
});

watcher.on("unlink", (path) => {
  const msg = `${path} file removed`;
  updateLogs(msg);
});

watcher.on("change", (path) => {
  if (path !== "logs.txt") {
    const msg = `${path} file change`;
    updateLogs(msg);
  }
});

watcher.on("ready", (path) => {
  console.log("Watching Files");
});
