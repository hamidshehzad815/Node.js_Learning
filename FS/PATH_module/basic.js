import { fileURLToPath } from "url";
import { join, dirname, extname, resolve, parse } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ext = extname(__filename);
const fullPath = join("/users", "docs", "file.txt");
const pathInfo = parse("/system/users/docs/file.txt");

console.log(ext);
console.log(__filename);
console.log(__dirname);
console.log(fullPath);
console.log(join("/users", "../system", "./logs", "file.txt"));
console.log(join("users", "//docs", "file.txt"));

console.log(resolve("file.txt"));
console.log(resolve("/users", "docs", "file.txt"));
console.log(resolve("/first", "/second", "third"));
console.log(resolve(__dirname, "config", "app.json"));

console.log(pathInfo);
console.log("Directory:", pathInfo.dir); // /users/docs
console.log("Filename:", pathInfo.base); // file.txt
console.log("Name only:", pathInfo.name); // file
console.log("Extension:", pathInfo.ext); // .txt

console.log(process.cwd());
