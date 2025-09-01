import { config } from "dotenv";
import mysql from "mysql2";
import fs from "fs";
config();

const parsedUrl = new URL(process.env.CONNECTION_STRING);

// Extract components from the parsed URL
const host = parsedUrl.hostname;
const user = parsedUrl.username;
const password = parsedUrl.password;
const database = parsedUrl.pathname.slice(1); // Remove the leading slash
const port = parsedUrl.port || 3306; // Default to 3306 if no port is provided

// Create a connection to the database
const connection = mysql.createConnection({
  host,
  user,
  password,
  database,
  port,
  ssl: { ca: fs.readFileSync(process.env.CA_FILE) },
  keepAliveInitialDelay: 10000,
  enableKeepAlive: true,
  multipleStatements: true,
});

// Connect to the database
connection.connect((err) => {
  if (err) {
    console.error("Error connecting to the database:", err.stack);
    return;
  }
  console.log("Connected to the MySQL database");
});

export default connection;
