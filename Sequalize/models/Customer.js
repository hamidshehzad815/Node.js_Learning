import connection from "../Database/ConnectDatabase.js";
import { DataTypes } from "sequelize";

const Customer = connection.define(
  "Customer",
  {
    Name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    freezeTableName: true,
    timestamps: false,
  }
);

export default Customer;
