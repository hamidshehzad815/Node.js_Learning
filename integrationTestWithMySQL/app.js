// app.js
import express from "express";
import db from "./db";
const app = express();

app.use(express.json());

// Create a user
app.post("/users", async (req, res) => {
  const { name, email } = req.body;
  try {
    const [result] = await db.query(
      `
      INSERT INTO users (name, email)
      VALUES (?, ?);
    `,
      [name, email]
    );

    res.status(201).json({ id: result.insertId, name, email });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get users
app.get("/users", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM users");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = app;
