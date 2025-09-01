import client from "./client.js";

async function hset_hget() {
  let res = await client.hset("users:1", {
    name: "Hamid Shehzad",
    age: 22,
  });
  console.log(res);

  const nameOnly = await client.hget("users:1", "name");
  console.log("Name: ", nameOnly);

  const [name, age] = await client.hmget("users:1", ["name", "age"]);
  console.log("Name: ", name);
  console.log("Age: ", age);

  const user = await client.hgetall("users:1");
  console.log("Name: ", user.name);
  console.log("Age: ", user.age);
}

async function hsetex() {
  // Set two fields with EX (expire), KEEPTTL, and values
  const res = await client.hset("users:1", {
    name: "Hamid Shehzad",
    age: 22,
  });

  client.expire("users:1", 10);
  const len = await client.hstrlen("users:1", "age");
  console.log(len);

  const ttl = await client.ttl("users:1");
  console.log(ttl);

  const allvalues = await client.hvals("users:1");
  console.log(allvalues);

  const randomField = await client.hrandfield("users:1", 1);
  console.log(randomField);
}

hsetex();
