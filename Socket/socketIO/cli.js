#!/usr/bin/env node
import { io } from "socket.io-client";
import inquirer from "inquirer";
import { EventEmitter } from "events";

EventEmitter.defaultMaxListeners = 50;

class CLI {
  constructor() {
    this.users = [];
    this.socket = NaN;
    this.initiateClient();
  }

  initiateClient(host = "http://localhost", port = 3000) {
    const url = `${host}:${port}`;
    console.log(`🔗 Connecting to ${url} ...`);
    this.socket = io(url);

    this.socket.on("connect", async () => {
      console.log("Welcome to CLI chat");
      if (await this.connect()) {
        console.log("Connection Successfull");
        this.messaging();
      } else {
        this.socket.disconnect();
      }
    });

    this.socket.on("disconnect", () => {
      console.log("❌ Disconnected from server");
    });
  }

  async connect() {
    const answer = await inquirer.prompt([
      {
        type: "list",
        name: "choice",
        message: "Pick your choice: ",
        choices: ["login", "signup"],
      },
    ]);
    let status = false;
    if (answer.choice === "login") {
      status = await this.login();
    } else {
      status = await this.signup();
    }
    console.log("status");
    return status;
  }

  async login() {
    const currentUser = await this.getUser();
    for (let user of this.users) {
      if (
        currentUser.Username === user.Username &&
        currentUser.password === user.password
      ) {
        return true;
      }
    }
    return false;
  }

  async signup() {
    const user = await this.getUser();
    this.users.push(user);
    return true;
  }

  async getUser() {
    const user = await inquirer.prompt([
      {
        type: "input",
        name: "Username",
        message: "What's your name? ",
      },
      {
        type: "password",
        name: "password",
        message: "Enter Your Password: ",
        mask: "*",
      },
    ]);
    return user;
  }

  async messaging() {}
}

new CLI();
