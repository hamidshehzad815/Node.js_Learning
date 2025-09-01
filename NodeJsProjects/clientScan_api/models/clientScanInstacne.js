const mongoose = require("mongoose");
const { validate: isUuid } = require("uuid");
const Joi = require("joi");

const csInstanceSchema = new mongoose.Schema({
  /*
            datatype of csInstance will be string,it must be unique and
            it's value must not null and it's length will be 32 char long
        */
  _id: {
    type: String,
    unique: true,
    required: true,
    validate: {
      validator: function (v) {
        return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
          v
        );
      },
      message: (props) => `${props.value} is not a valid GUID!`,
    },
  },
  /*
        datatype of customerId will be string,it must be unique and
        it's value must not null and it's length will be 32 char long
    */
  // customerId: {
  //   type: String,
  //   required: true,
  //   validate: {
  //     validator: function (v) {
  //       return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
  //         v
  //       );
  //     },
  //     message: (props) => `${props.value} is not a valid GUID!`,
  //   },
  // },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  /*
        datatype of zoneId will be string,it must be unique and
        it's value must not null and it's length will be 32 char long
    */
  zoneId: {
    type: String,
    required: true,
    validate: {
      validator: function (v) {
        return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
          v
        );
      },
      message: (props) => `${props.value} is not a valid GUID!`,
    },
  },
  /*
    datatype will be string with maxlength of 100
  */
  name: {
    type: String,
    maxlength: 100,
    trim: true,
    default: "",
  },
  /*
    datatype will be string with maxlength of 500
  */
  description: {
    type: String,
    maxlength: 500,
    trim: true,
    default: "",
  },
});

const CleintScanInstance = mongoose.model("csInstance", csInstanceSchema);

function validate(csInstance) {
  const schema = Joi.object({
    customerId: Joi.string()
      .regex(/^[a-fA-F0-9]{24}$/)
      .required(),
    zoneId: Joi.string().uuid().required(),
    name: Joi.string().max(100),
    description: Joi.string().max(500),
  }).unknown(true);
  return schema.validate(csInstance);
}
module.exports = {
  csInstanceSchema,
  CleintScanInstance,
  validate,
};
