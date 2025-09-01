export default {
  // Use node environment for testing
  testEnvironment: 'node',
  
  // Module file extensions
  moduleFileExtensions: ['js', 'json'],
  
  // Test file patterns
  testMatch: ['**/*.test.js'],
  
  // Setup for ES modules (no transform needed with type: module)
  transform: {},
  
  // Timeout for tests (useful for socket.io tests)
  testTimeout: 10000
};
