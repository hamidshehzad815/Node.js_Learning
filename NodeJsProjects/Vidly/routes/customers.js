const { Customer, validateCustomer } = require("../models/customer");
const _ = require("lodash");
const express = require("express");
const router = express.Router();

router.get("/", async (req, res) => {
  const customers = await Customer.find();
  if (!customers.length)
    return res.status(404).send({ message: "No customer found" });

  res.status(200).send(customers);
});

router.post("/", async (req, res) => {
  const { error } = validateCustomer(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  let customer = new Customer(_.pick(req.body, ["name", "phone", "isGold"]));
  customer = await customer.save();
  res.send(customer);
});

router.put("/:id", async (req, res) => {
  //   const { error } = validateCustomer(req.body);
  //   if (error) return res.status(400).send(error.details[0].message);

  let customer = await Customer.findById(req.params.id);
  if (!customer) return res.status(404).send({ message: "No customer Found" });

  await Customer.updateOne(
    { _id: customer._id },
    {
      $set: {
        name: req.body.name || customer.name,
        phone: req.body.phone || customer.phone,
        isGold:
          req.body.isGold !== undefined ? req.body.isGold : customer.isGold,
      },
    },
    {
      runValidators: true,
    }
  );

  res.status(200).send({ message: "Customer Udpated" });
});

router.delete("/:id", async (req, res) => {
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer) return res.status(400).send({ message: "Customer not found" });

  res.status(200).send({ message: "Customer Deleted" });
});
module.exports = router;
