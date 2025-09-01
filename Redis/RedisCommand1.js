import client from "./client.js";

async function set_and_get() {
  let res = await client.set("users:1", "Hamid Shehzad", "GET");
  console.log(res);

  res = await client.get("users:1");
  console.log(res);
}

async function mset_and_mget() {
  let res = await client.mset(
    "users:1",
    "Hamid Shehzad",
    "users:2",
    "Nabia Tahir"
  );
  console.log("Set :", res);

  res = await client.mget("users:1", "users:2");
  console.log("Get :", res);
}

async function append() {
  let res = await client.append("users:1", " Shehzad");
  console.log(res);

  const strlen = await client.strlen("users:1");
  console.log("String Lenght: ", strlen);

  const getRange = await client.getrange("users:1", 0, 5);
  console.log("0-6: ", getRange);

  res = await client.get("users:1");
  console.log(res);
}

async function lpush() {
  let res = await client.lpush("users:1", ["hamid", "nabia", "tahir"]);
  console.log(res);

  res = await client.lrange("users:1", 0, -1);
  console.log(res);
}

async function rpush() {
  let res = await client.rpush("users:1", ["haider", "rehan", "shah"]);
  console.log(res);

  res = await client.lrange("users:1", 0, -1);
  console.log(res);
}
async function lindex() {
  const res = await client.lindex("users:1", 1);
  console.log(res);
}

async function linsert() {
  const res = await client.linsert("users:1", "BEFORE", "hamid", "Gujjar");
  console.log(res);
}

async function llen() {
  const res = await client.llen("users:1");
  console.log(res);
}

async function setCommands() {
  const res1 = await client.sadd("bikes:racing:france", "bike:1");
  console.log(res1); // >>> 1

  const res2 = await client.sadd("bikes:racing:france", "bike:1");
  console.log(res2); // >>> 0
  const res3 = await client.sadd("bikes:racing:france", ["bike:2", "bike:3"]);
  console.log(res3); // >>> 2
  const res4 = await client.sadd("bikes:racing:usa", ["bike:1", "bike:4"]);
  console.log(res4); // >>> 2

  await client.del("bikes:racing:france");
  await client.del("bikes:racing:usa");
  await client.sadd("bikes:racing:france", "bike:1", "bike:2", "bike:3");
  await client.sadd("bikes:racing:usa", "bike:1", "bike:4");
  const res5 = await client.sismember("bikes:racing:usa", "bike:1");
  console.log(res5); // >>> 1

  const res6 = await client.sismember("bikes:racing:usa", "bike:2");
  console.log(res6); // >>> 0

  await client.del("bikes:racing:france");
  await client.del("bikes:racing:usa");
  await client.sadd("bikes:racing:france", "bike:1", "bike:2", "bike:3");
  await client.sadd("bikes:racing:usa", "bike:1", "bike:4");
  const res7 = await client.sinter("bikes:racing:france", "bikes:racing:usa");
  console.log(res7); // >>> {'bike:1'}

  await client.del("bikes:racing:france");
  await client.sadd("bikes:racing:france", ["bike:1", "bike:2", "bike:3"]);
  const res8 = await client.scard("bikes:racing:france");
  console.log(res8); // >>> 3

  const res9 = await client.sadd("bikes:racing:france", [
    "bike:1",
    "bike:2",
    "bike:3",
  ]);
  console.log(res9); // >>> 3

  const res10 = await client.smembers("bikes:racing:france");
  console.log(res10); // >>> ['bike:1', 'bike:2', 'bike:3']

  const res11 = await client.sismember("bikes:racing:france", "bike:1");
  console.log(res11); // >>> 1

  const res12 = await client.smismember("bikes:racing:france", [
    "bike:2",
    "bike:3",
    "bike:4",
  ]);
  console.log(res12); // >>> [1, 1, 0]

  await client.sadd("bikes:racing:france", ["bike:1", "bike:2", "bike:3"]);
  await client.sadd("bikes:racing:usa", ["bike:1", "bike:4"]);
  const res13 = await client.sdiff(["bikes:racing:france", "bikes:racing:usa"]);
  console.log(res13); // >>> [ 'bike:2', 'bike:3' ]

  await client.sadd("bikes:racing:france", ["bike:1", "bike:2", "bike:3"]);
  await client.sadd("bikes:racing:usa", ["bike:1", "bike:4"]);
  await client.sadd("bikes:racing:italy", [
    "bike:1",
    "bike:2",
    "bike:3",
    "bike:4",
  ]);

  const res14 = await client.sinter([
    "bikes:racing:france",
    "bikes:racing:usa",
    "bikes:racing:italy",
  ]);
  console.log(res14); // >>> ['bike:1']

  const res15 = await client.sunion([
    "bikes:racing:france",
    "bikes:racing:usa",
    "bikes:racing:italy",
  ]);
  console.log(res15); // >>> ['bike:1', 'bike:2', 'bike:3', 'bike:4']

  const res16 = await client.sdiff([
    "bikes:racing:france",
    "bikes:racing:usa",
    "bikes:racing:italy",
  ]);
  console.log(res16); // >>> []

  const res17 = await client.sdiff(["bikes:racing:usa", "bikes:racing:france"]);
  console.log(res17); // >>> ['bike:4']

  const res18 = await client.sdiff(["bikes:racing:france", "bikes:racing:usa"]);
  console.log(res18); // >>> ['bike:2', 'bike:3']

  await client.sadd("bikes:racing:france", [
    "bike:1",
    "bike:2",
    "bike:3",
    "bike:4",
    "bike:5",
  ]);

  const res19 = await client.srem("bikes:racing:france", "bike:1");
  console.log(res19); // >>> 1

  const res20 = await client.spop("bikes:racing:france");
  console.log(res20); // >>> bike:3 or other random value

  const res21 = await client.smembers("bikes:racing:france");
  console.log(res21); // >>> ['bike:2', 'bike:4', 'bike:5']; depends on previous result

  const res22 = await client.srandmember("bikes:racing:france");
  console.log(res22); // >>> bike:4 or other random value
}
setCommands();
