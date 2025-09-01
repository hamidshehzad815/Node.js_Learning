const mongoose = require("mongoose"); //loading mongoose module
const config = require("config"); //loading config module

/*
This function is used to connect to datbase
first it get db base connection string from config folder
then connect to database if connection is ok then .then()
execute else .catch() block will execute
*/
module.exports = function () {
  const db = config.get("db");
  mongoose
    .connect(db)
    .then(() => {
      console.log(`Connected to database:${db}`);
    })
    .catch(() => {
      console.log(`Failed to connect database:${db}`);
    });
};
