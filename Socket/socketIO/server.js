import express from "express";
import http from "http";
import { Server } from "socket.io";

export function createServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: "*" } });

  // Simple test route
  app.get("/", (req, res) => {
    res.send("✅ Server is running");
  });

  io.on("connection", (socket) => {
    console.log("🔌 Client connected:", socket.id);

    // Simple ping-pong
    socket.on("ping", () => {
      socket.emit("pong", "PONG!");
    });

    // With ack callback
    socket.on("withAck", (msg, callback) => {
      const updated = { ...msg, name: "Hamid" };
      callback(updated);
    });

    // Join a room
    socket.on("joinRoom", (room) => {
      socket.join(room);
      socket.emit("joined", room);
    });

    // Send message to a room
    socket.on("roomMsg", ({ room, msg }) => {
      io.to(room).emit("roomMessage", `${socket.id}: ${msg}`);
    });

    socket.on("disconnect", () => {
      console.log("❌ Client disconnected:", socket.id);
    });
  });

  return { app, server, io };
}

// Run standalone if called directly
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const { server } = createServer();
  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () =>
    console.log(`🚀 Server on http://localhost:${PORT}`)
  );
}
