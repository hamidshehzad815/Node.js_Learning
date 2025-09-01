import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // your frontend URL
  },
});

io.on("connection", (socket) => {
  console.log("✅ Client Connected: ", socket.id);

  socket.on("chatMessage", (user) => {
    console.log(user.username, user.message);
    io.emit("chatMessage", user);
  });

  socket.on("userJoined", (user) => {
    const msg = `${user.username} joined the chat`;
    console.log(msg);
    socket.broadcast.emit("userJoined", msg);
  });

  socket.on("userLeft", (user) => {
    const msg = `${user.username} left the chat`;
    console.log(msg);
    socket.broadcast.emit("userLeft", msg);
  });

  socket.on("disconnect", () => {
    console.log("❌ Client Disconnected: ", socket.id);
  });
});

app.listen(4500, "192.168.1.21", () => {
  console.log("🖥️ Server is running on 4500");
  console.log("http://localhost:4500");
});
