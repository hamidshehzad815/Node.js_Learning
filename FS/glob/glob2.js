import { glob, globSync, globStream, globStreamSync, Glob } from "glob";
const jsfiles = await glob("**/*.js", { ignore: "node_modules/**" });

console.log(jsfiles);
