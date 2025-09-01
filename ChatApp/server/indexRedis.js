/**
 * REAL-TIME CHAT APPLICATION SERVER WITH REDIS
 *
 * This Socket.IO server handles:
 * - Multi-room chat functionality
 * - User state management WITH REDIS (persistent storage)
 * - Real-time messaging
 * - User activity tracking (typing indicators)
 * - Room management and user lists
 *
 * Architecture: Express.js + Socket.IO + Redis for state management
 */

import express from "express";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import redis from "redis";

// ES Module compatibility for __dirname (since ES modules don't have __dirname by default)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Server configuration
const PORT = process.env.PORT || 3500; // Use environment port or default to 3500
const ADMIN = "Admin"; // Constant for system messages sender name

// Express app setup for serving static files (frontend)
const app = express();

// Serve static files from 'public' directory (HTML, CSS, JS files)
app.use(express.static(path.join(__dirname, "public")));

/**
 * REDIS CLIENT SETUP
 *
 * Redis connection for persistent user state management
 * In production, configure with proper host, port, password, etc.
 */
const redisClient = redis.createClient({
  host: process.env.REDIS_HOST || "localhost",
  port: process.env.REDIS_PORT || 6379,
  // password: process.env.REDIS_PASSWORD, // Add if Redis has authentication
});

// Handle Redis connection events
redisClient.on("connect", () => {
  console.log("Connected to Redis");
});

redisClient.on("error", (err) => {
  console.error("Redis connection error:", err);
});

// Connect to Redis
await redisClient.connect();

// Start HTTP server
const expressServer = app.listen(PORT, () => {
  console.log(`listening on port ${PORT}`);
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
 * MAIN SOCKET CONNECTION HANDLER
 *
 * Triggered when a client establishes WebSocket connection
 * Each connection gets a unique socket.id
 */
io.on("connection", (socket) => {
  console.log(`User ${socket.id} connected`);

  /**
   * INITIAL CONNECTION WELCOME
   * Send welcome message only to the newly connected user
   * Uses socket.emit() to send to single user, not broadcast
   */
  socket.emit("message", buildMsg(ADMIN, "Welcome to Chat App!"));

  /**
   * ROOM JOIN/SWITCH HANDLER
   *
   * Handles when user wants to join a chat room
   * Supports room switching (leaving previous room and joining new one)
   *
   * @param {Object} data - { name: string, room: string }
   */
  socket.on("enterRoom", async ({ name, room }) => {
    try {
      /**
       * STEP 1: HANDLE PREVIOUS ROOM (if user was already in a room)
       * Check if user was previously in another room and handle cleanup
       */
      const prevUser = await getUser(socket.id);
      const prevRoom = prevUser?.room;

      if (prevRoom) {
        // Remove user from previous room's socket group
        socket.leave(prevRoom);

        // Remove from Redis room set
        await redisClient.sRem(`room:${prevRoom}:users`, socket.id);

        // Notify other users in previous room that this user left
        io.to(prevRoom).emit(
          "message",
          buildMsg(ADMIN, `${name} has left the room`)
        );
      }

      /**
       * STEP 2: ADD/UPDATE USER IN REDIS STATE
       * Store user data in Redis with new room assignment
       */
      const user = await activateUser(socket.id, name, room);

      /**
       * STEP 3: UPDATE PREVIOUS ROOM'S USER LIST
       * Must happen AFTER user state update to reflect accurate count
       */
      if (prevRoom) {
        const prevRoomUsers = await getUsersInRoom(prevRoom);
        io.to(prevRoom).emit("userList", {
          users: prevRoomUsers,
        });
      }

      /**
       * STEP 4: JOIN NEW ROOM
       * Add socket to new room's group for targeted messaging
       */
      socket.join(user.room);

      /**
       * STEP 5: SEND CONFIRMATION TO JOINING USER
       * Private message to user who just joined
       */
      socket.emit(
        "message",
        buildMsg(ADMIN, `You have joined the ${user.room} chat room`)
      );

      /**
       * STEP 6: NOTIFY OTHER ROOM MEMBERS
       * Broadcast to all other users in the room (excluding the joiner)
       */
      socket.broadcast
        .to(user.room)
        .emit("message", buildMsg(ADMIN, `${user.name} has joined the room`));

      /**
       * STEP 7: UPDATE USER LIST FOR CURRENT ROOM
       * Send updated user list to ALL users in current room
       */
      const currentRoomUsers = await getUsersInRoom(user.room);
      io.to(user.room).emit("userList", {
        users: currentRoomUsers,
      });

      /**
       * STEP 8: UPDATE GLOBAL ROOM LIST
       * Send updated active rooms list to ALL connected users (all rooms)
       */
      const activeRooms = await getAllActiveRooms();
      io.emit("roomList", {
        rooms: activeRooms,
      });
    } catch (error) {
      console.error("Error in enterRoom:", error);
      socket.emit(
        "message",
        buildMsg(ADMIN, "Error joining room. Please try again.")
      );
    }
  });

  /**
   * USER DISCONNECTION HANDLER
   *
   * Triggered when user closes browser, loses connection, or navigates away
   * Handles cleanup of user state and notifications
   */
  socket.on("disconnect", async () => {
    try {
      /**
       * STEP 1: GET USER INFO BEFORE REMOVAL
       * Retrieve user data before removing from Redis (needed for notifications)
       */
      const user = await getUser(socket.id);

      /**
       * STEP 2: REMOVE USER FROM REDIS STATE
       * Clean up user from Redis storage
       */
      await userLeavesApp(socket.id);

      /**
       * STEP 3: NOTIFY ROOM MEMBERS (if user was in a room)
       * Only send notifications if user was actually in a room
       */
      if (user) {
        // Notify remaining room members that user left
        io.to(user.room).emit(
          "message",
          buildMsg(ADMIN, `${user.name} has left the room`)
        );

        // Update user list for the room user was in
        const remainingUsers = await getUsersInRoom(user.room);
        io.to(user.room).emit("userList", {
          users: remainingUsers,
        });

        // Update global room list (room might be empty now)
        const activeRooms = await getAllActiveRooms();
        io.emit("roomList", {
          rooms: activeRooms,
        });
      }

      console.log(`User ${socket.id} disconnected`);
    } catch (error) {
      console.error("Error in disconnect handler:", error);
    }
  });

  /**
   * CHAT MESSAGE HANDLER
   *
   * Handles regular chat messages from users
   * Messages are only sent to users in the same room
   *
   * @param {Object} data - { name: string, text: string }
   */
  socket.on("message", async ({ name, text }) => {
    try {
      /**
       * STEP 1: FIND USER'S CURRENT ROOM FROM REDIS
       * Determine which room the sender is in
       */
      const user = await getUser(socket.id);
      const room = user?.room;

      /**
       * STEP 2: BROADCAST MESSAGE TO ROOM
       * Send message to ALL users in the room (including sender)
       * Only proceed if user is actually in a room
       */
      if (room) {
        io.to(room).emit("message", buildMsg(name, text));
      }
    } catch (error) {
      console.error("Error in message handler:", error);
    }
  });

  /**
   * TYPING ACTIVITY HANDLER
   *
   * Handles "user is typing..." indicators
   * Shows real-time typing status to other room members
   *
   * @param {string} name - Username who is typing
   */
  socket.on("activity", async (name) => {
    try {
      /**
       * STEP 1: FIND USER'S CURRENT ROOM FROM REDIS
       */
      const user = await getUser(socket.id);
      const room = user?.room;

      /**
       * STEP 2: BROADCAST TYPING STATUS
       * Send to other room members (exclude the typer)
       * Uses socket.broadcast.to() to exclude sender
       */
      if (room) {
        socket.broadcast.to(room).emit("activity", name);
      }
    } catch (error) {
      console.error("Error in activity handler:", error);
    }
  });
});

/**
 * =======================================================================
 *                           UTILITY FUNCTIONS
 * =======================================================================
 */

/**
 * MESSAGE BUILDER UTILITY
 *
 * Creates standardized message objects with timestamp
 * All messages sent through Socket.IO use this format
 *
 * @param {string} name - Sender's name (can be username or "Admin")
 * @param {string} text - Message content
 * @returns {Object} - Formatted message object
 */
function buildMsg(name, text) {
  return {
    name,
    text,
    time: new Intl.DateTimeFormat("default", {
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    }).format(new Date()),
  };
}

/**
 * =======================================================================
 *                        REDIS USER STATE FUNCTIONS
 * =======================================================================
 */

/**
 * ADD OR UPDATE USER IN REDIS
 *
 * Stores user data in Redis using JSON format
 * Also adds user to room set for efficient room member lookup
 *
 * @param {string} id - Socket ID (unique identifier)
 * @param {string} name - User's display name
 * @param {string} room - Room name user is joining
 * @returns {Object} - User object that was stored
 */
async function activateUser(id, name, room) {
  const user = {
    id,
    name,
    room,
    joinedAt: Date.now(),
  };

  try {
    // Store user data as JSON string in Redis
    await redisClient.set(`user:${id}`, JSON.stringify(user));

    // Add user ID to room set for efficient room member queries
    await redisClient.sAdd(`room:${room}:users`, id);

    // Set expiration for user data (optional - 24 hours)
    await redisClient.expire(`user:${id}`, 86400);

    return user;
  } catch (error) {
    console.error("Error activating user in Redis:", error);
    throw error;
  }
}

/**
 * REMOVE USER FROM REDIS
 *
 * Removes user from Redis storage and all room associations
 * Used for cleanup when socket connection is lost
 *
 * @param {string} id - Socket ID of user to remove
 */
async function userLeavesApp(id) {
  try {
    // Get user data before deletion (to know which room to clean)
    const user = await getUser(id);

    if (user) {
      // Remove from room set
      await redisClient.sRem(`room:${user.room}:users`, id);
    }

    // Delete user data
    await redisClient.del(`user:${id}`);
  } catch (error) {
    console.error("Error removing user from Redis:", error);
    throw error;
  }
}

/**
 * FIND USER BY SOCKET ID IN REDIS
 *
 * Retrieves user information from Redis based on socket connection ID
 * Returns null if user not found
 *
 * @param {string} id - Socket ID to search for
 * @returns {Object|null} - User object or null if not found
 */
async function getUser(id) {
  try {
    const userData = await redisClient.get(`user:${id}`);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error("Error getting user from Redis:", error);
    return null;
  }
}

/**
 * GET ALL USERS IN SPECIFIC ROOM FROM REDIS
 *
 * Uses Redis set to get all user IDs in room, then fetches each user's data
 * Filters out any invalid/expired user records
 *
 * @param {string} room - Room name to filter by
 * @returns {Array} - Array of user objects in the specified room
 */
async function getUsersInRoom(room) {
  try {
    // Get all user IDs in the room from Redis set
    const userIds = await redisClient.sMembers(`room:${room}:users`);

    // Fetch user data for each ID
    const users = [];
    for (const id of userIds) {
      const user = await getUser(id);
      if (user) {
        users.push(user);
      } else {
        // Clean up stale reference if user data doesn't exist
        await redisClient.sRem(`room:${room}:users`, id);
      }
    }

    return users;
  } catch (error) {
    console.error("Error getting users in room from Redis:", error);
    return [];
  }
}

/**
 * GET ALL ACTIVE ROOM NAMES FROM REDIS
 *
 * Scans Redis for all room sets and returns rooms that have active users
 * Cleans up empty room sets automatically
 *
 * @returns {Array} - Array of unique room name strings that have users
 */
async function getAllActiveRooms() {
  try {
    // Get all room keys using pattern matching
    const roomKeys = await redisClient.keys("room:*:users");

    const activeRooms = [];

    for (const key of roomKeys) {
      // Extract room name from key (format: "room:ROOMNAME:users")
      const roomName = key.split(":")[1];

      // Check if room has any members
      const memberCount = await redisClient.sCard(key);

      if (memberCount > 0) {
        activeRooms.push(roomName);
      } else {
        // Clean up empty room set
        await redisClient.del(key);
      }
    }

    return activeRooms;
  } catch (error) {
    console.error("Error getting active rooms from Redis:", error);
    return [];
  }
}

/**
 * GRACEFUL SHUTDOWN HANDLER
 *
 * Properly closes Redis connection when server shuts down
 */
process.on("SIGINT", async () => {
  console.log("Shutting down server...");
  await redisClient.quit();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("Shutting down server...");
  await redisClient.quit();
  process.exit(0);
});
