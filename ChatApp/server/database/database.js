/**
 * USER STATE MANAGEMENT - IN-MEMORY DATABASE
 *
 * This module handles all user state operations:
 * - Adding/updating users
 * - Removing users
 * - Finding users by ID
 * - Getting users by room
 * - Managing active rooms
 *
 * Architecture: In-memory array storage
 * In production, this would be replaced with Redis, MongoDB, PostgreSQL, etc.
 */

/**
 * USER STATE STORAGE
 *
 * In-memory storage for all connected users and their room assignments.
 * In production, this would typically be stored in a database (Redis, MongoDB, etc.)
 *
 * Structure: { users: [{ id: socketId, name: username, room: roomName }] }
 */
const UsersState = {
  users: [], // Array to store all active users

  /**
   * Update the entire users array
   * @param {Array} newUsersArray - New array of user objects
   */
  setUsers: function (newUsersArray) {
    this.users = newUsersArray;
  },
};

/**
 * =======================================================================
 *                        USER STATE FUNCTIONS
 * =======================================================================
 */

/**
 * ADD OR UPDATE USER IN STATE
 *
 * Adds new user or updates existing user's room assignment
 * Prevents duplicate users by filtering out existing socket.id first
 *
 * @param {string} id - Socket ID (unique identifier)
 * @param {string} name - User's display name
 * @param {string} room - Room name user is joining
 * @returns {Object} - User object that was added/updated
 */
export function activateUser(id, name, room) {
  const user = { id, name, room };

  // Remove any existing user with same socket.id, then add new/updated user
  UsersState.setUsers([
    ...UsersState.users.filter((user) => user.id !== id),
    user,
  ]);

  return user;
}

/**
 * REMOVE USER FROM STATE
 *
 * Removes user from active users list when they disconnect
 * Used for cleanup when socket connection is lost
 *
 * @param {string} id - Socket ID of user to remove
 */
export function userLeavesApp(id) {
  UsersState.setUsers(UsersState.users.filter((user) => user.id !== id));
}

/**
 * FIND USER BY SOCKET ID
 *
 * Retrieves user information based on their socket connection ID
 * Returns undefined if user not found
 *
 * @param {string} id - Socket ID to search for
 * @returns {Object|undefined} - User object or undefined if not found
 */
export function getUser(id) {
  return UsersState.users.find((user) => user.id === id);
}

/**
 * GET ALL USERS IN SPECIFIC ROOM
 *
 * Filters users array to return only users in specified room
 * Used for generating room member lists
 *
 * @param {string} room - Room name to filter by
 * @returns {Array} - Array of user objects in the specified room
 */
export function getUsersInRoom(room) {
  return UsersState.users.filter((user) => user.room === room);
}

/**
 * GET ALL ACTIVE ROOM NAMES
 *
 * Extracts unique room names from all active users
 * Returns array of room names that currently have users
 *
 * @returns {Array} - Array of unique room name strings
 */
export function getAllActiveRooms() {
  return Array.from(new Set(UsersState.users.map((user) => user.room)));
}

/**
 * GET TOTAL USER COUNT
 *
 * Returns the total number of connected users
 * Useful for monitoring and analytics
 *
 * @returns {number} - Total number of active users
 */
export function getTotalUsers() {
  return UsersState.users.length;
}

/**
 * GET ALL USERS (ADMIN FUNCTION)
 *
 * Returns all user data - useful for debugging or admin panels
 * Should be used carefully in production
 *
 * @returns {Array} - Array of all user objects
 */
export function getAllUsers() {
  return [...UsersState.users]; // Return a copy to prevent external mutation
}

/**
 * CLEAR ALL USERS (ADMIN FUNCTION)
 *
 * Removes all users from state - useful for testing or admin operations
 * Use with caution in production
 */
export function clearAllUsers() {
  UsersState.setUsers([]);
}

/**
 * USER EXISTS CHECK
 *
 * Checks if a user with given socket ID exists in the system
 *
 * @param {string} id - Socket ID to check
 * @returns {boolean} - True if user exists, false otherwise
 */
export function userExists(id) {
  return UsersState.users.some((user) => user.id === id);
}
