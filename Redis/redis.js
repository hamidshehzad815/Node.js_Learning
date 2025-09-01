// redis-connect.js
const Redis = require("ioredis");

// Replace with your actual Redis Cloud credentials
const redis = new Redis({
  host: "127.0.0.1", // or your Redis Cloud hostname
  port: 6379, // or your Redis Cloud port
  // password: 'your_password', // Uncomment if needed
});

// Connection events
redis.on("connect", () => {
  console.log("✅ Successfully connected to Redis");
});

redis.on("ready", async () => {
  console.log("🚀 Redis connection is ready for commands");

  try {
    // Insert sample data
    await redis.set(
      "user:1001",
      JSON.stringify({ name: "Ali", city: "Lahore" })
    );
    console.log("📦 Data inserted successfully");

    // Retrieve and print the data
    const data = await redis.get("user:1001");
    console.log("📬 Retrieved data:", JSON.parse(data));
  } catch (err) {
    console.error("❌ Error inserting or retrieving data:", err);
  } finally {
    redis.quit();
  }
});

redis.on("error", (err) => {
  console.error("❌ Redis connection error:", err);
});

redis.on("close", () => {
  console.log("🔌 Redis connection closed");
});
