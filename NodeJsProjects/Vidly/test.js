const _ = require("lodash");
const people = [
  { name: "John", age: 25 },
  { name: "Jane", age: 30 },
];

const names = people.map((p) => _.pick(p, ["name"]));
console.log(names);
