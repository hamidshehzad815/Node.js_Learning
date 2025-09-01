import { DataTypes, Sequelize } from "sequelize";

const sequelize = new Sequelize("practice", "postgres", null, {
  host: "localhost",
  dialect: "postgres",
  logging: false,
});

async function main() {
  try {
    await sequelize.authenticate();
    console.log("✅ Connection has been established successfully.");

    const Customer = sequelize.define(
      "Customer",
      {
        firstName: {
          type: DataTypes.STRING,
          allowNull: false,
          // defaultValue: "Hamid",
        },
        lastName: {
          type: DataTypes.STRING,
          allowNull: true,
          defaultValue: "Shehzad",
        },
        address: {
          type: DataTypes.STRING,
          allowNull: true,
          defaultValue: "House#E-19/B,R.A. Street",
        },
      },
      {
        timestamps: false,
        freezeTableName: true, // freezeTableName should be a boolean, not a string
      }
    );

    // Drop the table if it exists
    // await Customer.drop();
    // console.log("✅ Customer table dropped.");

    // Recreate the table with the specified model definition
    await Customer.sync({ force: true });
    console.log("✅ Customer table created (force sync).");

    // const customers = Customer.build({
    //   firstName: "Hamid",
    //   lastName: "Shehzad",
    //   address: "Bahria town",
    // });

    // await customers.save();

    const customer = await Customer.create({
      firstName: "Haider",
      lastName: "Ali",
      address: "Sahalmi",
    });

    // customer.firstName = "ML";
    // await customer.save();
    // console.log("✅ Customer Saved");

    // console.log(customer.toJSON());
    // console.log(JSON.stringify(customer, null, 4));

    // await customer.destroy();

    customer.firstName = "Mela";
    console.log("Old Name: ", customer.firstName);

    await customer.reload();
  } catch (error) {
    console.error(
      "❌ Unable to connect to the database or sync:",
      error.message
    );
  } finally {
    await sequelize.close();
    console.log("✅ Connection closed.");
  }
}

main();
