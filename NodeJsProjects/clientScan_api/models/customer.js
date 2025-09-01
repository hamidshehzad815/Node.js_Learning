const mongoose = require("mongoose");
const Joi = require("joi");
const jwt = require("jsonwebtoken");
const config = require("config");

const customerSchema = new mongoose.Schema({
  /*
    customer name will be string, minlength allowed is 5 and
    maxlength is 100, it's value must not null
  */
  customerName: {
    type: String,
    minlength: 5,
    maxlength: 100,
    required: true,
    trim: true,
  },
  /*
    datatype will be string with minlengh of 50 and maxlength
    of 500
  */
  description: {
    type: String,
    maxlength: 500,
    trim: true,
    default: "",
  },
  /*
    email must be string and unique and value must not null
  */
  email: {
    type: String,
    unique: true,
    required: true,
    trim: true,
  },
  /*
    password will be of string datatype and it must be not null
    minlength and maxlength allowed is 15 and 100 respectively
  */
  password: {
    type: String,
    trim: true,
    required: true,
    minlength: 15,
    maxlength: 100,
  },
  /*
    datatype will be string with maxlength of 25
  */
  contactNumber: {
    type: String,
    maxlength: 25,
    trim: true,
    default: "",
  },
  /*
    datatype will be string with maxlength of 250
  */
  address: {
    type: String,
    maxlength: 250,
    trim: true,
    default: "",
  },
});

customerSchema.methods.generateAuthToken = function () {
  const payload = {
    _id: this._id,
  };
  const options = {
    expiresIn: "60s", // Token expires in 10 seconds
  };

  const token = jwt.sign(payload, config.get("jwtPrivateKey"), options);

  return token;
};

//creating customer model with customer schema defined above
const Customer = mongoose.model("Customer", customerSchema);

function validate(customer) {
  const schema = Joi.object({
    address: Joi.string().max(250),
    contactNumber: Joi.string().max(25),
    description: Joi.string().max(500),
    customerName: Joi.string().min(5).max(100).trim().required(),
    email: Joi.string().email().trim().required(),
    password: Joi.string().min(15).max(100).trim().required(),
  }).unknown(true);
  return schema.validate(customer);
}

function validateLogin(req) {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(15).max(100).required(),
  });
  return schema.validate(req);
}
//exporting customer schema and customer model
module.exports = {
  customerSchema,
  Customer,
  validate,
  validateLogin,
};
