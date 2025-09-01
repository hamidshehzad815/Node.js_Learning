// test/integration.test.js
import chai from "chai"
import expect from chai.expect
import request from "supertest"
import app from "../app"
import db from "../db"

describe("Integration Tests for Express with MySQL", function () {
  before(async function () {
    // Set up the database schema before running tests
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE
      );
    `);
  });

  after(async function () {
    // Clean up the database schema after all tests
    await db.query(`DROP TABLE IF EXISTS users`);
  });

  describe("POST /users", function () {
    it("should create a new user", async function () {
      const user = { name: "John Doe", email: "john.doe@example.com" };
      const response = await request(app).post("/users").send(user).expect(201);

      expect(response.body).to.have.property("id");
      expect(response.body.name).to.equal(user.name);
      expect(response.body.email).to.equal(user.email);
    });
  });

  describe("GET /users", function () {
    it("should retrieve all users", async function () {
      const response = await request(app).get("/users").expect(200);

      expect(response.body).to.be.an("array");
      expect(response.body.length).to.be.at.least(1);
      expect(response.body[0]).to.have.property("id");
      expect(response.body[0].name).to.equal("John Doe");
    });
  });
});
