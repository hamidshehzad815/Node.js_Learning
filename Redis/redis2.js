import redis from "redis";

const client = redis.createClient({
  socket: {
    host: "127.0.0.1",
    port: 6379,
  },
});

client.on("ready", () => console.log("Redis connection ready"));
client.on("end", () => console.log("Redis connection has closed."));
client.on("reconnecting", (o) => {
  console.log("Redis client is reconnecting");
  if (o) {
    console.log("Attempt number:", o.attempt);
    console.log("Delay:", o.delay);
  }
});
client.on("error", (err) => {
  console.error("Redis Client Error:", err);
});

async () => {
  try {
    await client.connect();

    // Set key
    const setReply = await client.set("Name", "Hamid");
    console.log("Set result:", setReply); // usually "OK"

    // Get key
    const getReply = await client.get("Name");
    console.log("Value of 'Name':", getReply); // should be "Hamid"

    // Disconnect after you're done
    await client.quit();
  } catch (err) {
    console.error("Error:", err);
  }
};

async () => {
  try {
    await client.connect();

    const setReply = await client.rPush("students", ["Hamid", "usama"]);
    console.log(setReply);

    const getReply = await client.lRange("students", 0, -1);
    console.log(getReply);

    await client.quit();
  } catch (err) {
    console.log(err);
  }
};

async () => {
  try {
    await client.connect();

    const setReply = await client.sAdd("students", ["Hamid", "Nabia", "Hamid"]);
    console.log(setReply);

    const getReply = await client.sMembers("students");
    console.log(getReply);

    await client.quit();
  } catch (err) {
    console.log(err);
  }
};

(async () => {
  try {
    await client.connect();

    const setReply = await client.hSet("User:1", {
      name: "Hamid",
      email: "HAMID@gmail.com",
    });
    console.log(setReply);

    const getReply = await client.hGetAll("User:1");
    console.log(getReply);

    await client.quit();
  } catch (err) {
    console.log(err);
  }
})();
