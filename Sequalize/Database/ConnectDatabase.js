import { Sequelize } from "sequelize";

const connection = new Sequelize("practice", "postgres", null, {
  dialect: "postgres",
  host: "localhost",
  logging: false,
});

export default connection;
