import connection from "./Database/ConnectDatabase.js";
import verifyDatabaseConnection from "./Database/verifyDatabase.js";
import Customer from "./models/Customer.js";

const addCustomer = async (name, phone) => {
  try {
    verifyDatabaseConnection();
    await Customer.sync();
    const customer = await Customer.create({
      Name: name,
      phone: phone,
    });
    console.log("✅ Customer Saved 😏");
  } catch (error) {
    console.log("❌ ", error.message, " 🥺");
  } finally {
    await connection.close();
  }
};

const allCustomers = async () => {
  try {
    verifyDatabaseConnection();
    await Customer.sync();
    console.log("✅ Reading Customers 📖");
    const customers = await Customer.findAll({
      attributes: [
        ["Name", "FullName"],
        [connection.fn("COUNT", connection.col("Name")), "noOfCustomer"],
      ],
      group: ["Name"],
      raw: true,
    });
    customers.forEach((customer) => {
      console.log(customer.FullName, customer.noOfCustomer);
    });
  } catch (error) {
    console.log("❌ ", error.message, " 🥺");
  } finally {
    await connection.close();
  }
};

const findById = async (id) => {
  try {
    verifyDatabaseConnection();
    await Customer.sync();
    console.log("✅ Reading Customers 📖");
    const customers = await Customer.findAll({
      attributes: {
        exclude: ["phone"],
      },
      where: {
        id: id,
      },
    });
    customers.forEach((customer) => {
      console.log(customer);
    });
  } catch (error) {
    console.log("❌ ", error.message, " 🥺");
  } finally {
    await connection.close();
  }
};

findById(1);
// allCustomers();
// addCustomer("Hamid Shehzad", "03127846622");
