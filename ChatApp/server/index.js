/**
 * REAL-TIME CHAT APPLICATION SERVER - MODULAR ARCHITECTURE
 *
 * This is the main server entry point with clean separation of concerns:
 * - Express.js for static file serving
 * - Socket.IO server setup and CORS configuration  
 * - Modular socket handlers (imported from ./socket/)
 * - Modular database operations (imported from ./database/)
 *
 * Architecture: Express.js + Socket.IO + Modular Components
 */

import express from "express";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import { initializeSocketHandlers } from './socket/socketHandlers.js';

// ES Module compatibility for __dirname (since ES modules don't have __dirname by default)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Server configuration
const PORT = process.env.PORT || 3500; // Use environment port or default to 3500

// Express app setup for serving static files (frontend)
const app = express();

// Serve static files from 'public' directory (HTML, CSS, JS files)
app.use(express.static(path.join(__dirname, "public")));

// Start HTTP server
const expressServer = app.listen(PORT, () => {
  console.log(`🚀 Chat server running on port ${PORT}`);
  console.log(`📁 Serving static files from: ${path.join(__dirname, "public")}`);
});

/**
 * SOCKET.IO SERVER SETUP
 *
 * Configures Socket.IO server with CORS settings for cross-origin requests
 */
const io = new Server(expressServer, {
  cors: {
    origin:
      process.env.NODE_ENV === "production"
        ? false // In production: only same-origin requests allowed
        : ["http://localhost:5500", "http://127.0.0.1:5500"], // Development: allow Live Server ports
  },
});

/**
 * SOCKET CONNECTION HANDLER
 *
 * When a client connects, initialize all socket event handlers
 * All socket logic is now modularized in ./socket/socketHandlers.js
 */
io.on("connection", (socket) => {
  // Initialize all socket event handlers for this connection
  initializeSocketHandlers(io, socket);
});
