/**
 * SOCKET.IO EVENT HANDLERS
 *
 * This module contains all Socket.IO event handling logic:
 * - Connection management
 * - Room joining/switching
 * - Message broadcasting
 * - User activity tracking
 * - Disconnection cleanup
 */

import {
  activateUser,
  userLeavesApp,
  getUser,
  getUsersInRoom,
  getAllActiveRooms,
} from "../database/database.js";

const ADMIN = "Admin"; // Constant for system messages sender name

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
 * INITIALIZE SOCKET.IO HANDLERS
 *
 * Sets up all Socket.IO event listeners for a socket connection
 *
 * @param {Object} io - Socket.IO server instance
 * @param {Object} socket - Individual socket connection
 */
export function initializeSocketHandlers(io, socket) {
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
  socket.on("enterRoom", ({ name, room }) => {
    /**
     * STEP 1: HANDLE PREVIOUS ROOM (if user was already in a room)
     * Check if user was previously in another room and handle cleanup
     */
    const prevRoom = getUser(socket.id)?.room;

    if (prevRoom) {
      // Remove user from previous room's socket group
      socket.leave(prevRoom);

      // Notify other users in previous room that this user left
      io.to(prevRoom).emit(
        "message",
        buildMsg(ADMIN, `${name} has left the room`)
      );
    }

    /**
     * STEP 2: ADD/UPDATE USER IN STATE
     * Add user to our in-memory users array with new room assignment
     */
    const user = activateUser(socket.id, name, room);

    /**
     * STEP 3: UPDATE PREVIOUS ROOM'S USER LIST
     * Must happen AFTER user state update to reflect accurate count
     */
    if (prevRoom) {
      io.to(prevRoom).emit("userList", {
        users: getUsersInRoom(prevRoom),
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
    io.to(user.room).emit("userList", {
      users: getUsersInRoom(user.room),
    });

    /**
     * STEP 8: UPDATE GLOBAL ROOM LIST
     * Send updated active rooms list to ALL connected users (all rooms)
     */
    io.emit("roomList", {
      rooms: getAllActiveRooms(),
    });
  });

  /**
   * USER DISCONNECTION HANDLER
   *
   * Triggered when user closes browser, loses connection, or navigates away
   * Handles cleanup of user state and notifications
   */
  socket.on("disconnect", () => {
    /**
     * STEP 1: GET USER INFO BEFORE REMOVAL
     * Retrieve user data before removing from state (needed for notifications)
     */
    const user = getUser(socket.id);

    /**
     * STEP 2: REMOVE USER FROM STATE
     * Clean up user from our in-memory storage
     */
    userLeavesApp(socket.id);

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
      io.to(user.room).emit("userList", {
        users: getUsersInRoom(user.room),
      });

      // Update global room list (room might be empty now)
      io.emit("roomList", {
        rooms: getAllActiveRooms(),
      });
    }

    console.log(`User ${socket.id} disconnected`);
  });

  /**
   * CHAT MESSAGE HANDLER
   *
   * Handles regular chat messages from users
   * Messages are only sent to users in the same room
   *
   * @param {Object} data - { name: string, text: string }
   */
  socket.on("message", ({ name, text }) => {
    /**
     * STEP 1: FIND USER'S CURRENT ROOM
     * Determine which room the sender is in
     */
    const room = getUser(socket.id)?.room;

    /**
     * STEP 2: BROADCAST MESSAGE TO ROOM
     * Send message to ALL users in the room (including sender)
     * Only proceed if user is actually in a room
     */
    if (room) {
      io.to(room).emit("message", buildMsg(name, text));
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
  socket.on("activity", (name) => {
    /**
     * STEP 1: FIND USER'S CURRENT ROOM
     */
    const room = getUser(socket.id)?.room;

    /**
     * STEP 2: BROADCAST TYPING STATUS
     * Send to other room members (exclude the typer)
     * Uses socket.broadcast.to() to exclude sender
     */
    if (room) {
      socket.broadcast.to(room).emit("activity", name);
    }
  });
}
