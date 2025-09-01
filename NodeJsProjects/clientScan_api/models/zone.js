const mongoose = require("mongoose"); //import mongoose module
const Joi = require("joi");

const zoneSchema = new mongoose.Schema({
  _id: {
    /*
        datatype of zone if will be string,it must be unique and
        it's value must not null and it's length will be 32 char long
    */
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
    zone name will be string, min length allowed is 5 and
    max length is 100 char allowed, must be not null
  */
  zoneName: {
    type: String,
    minlength: 5,
    maxlength: 100,
    required: true,
    trim: true,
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
  /*
    datatype will be string with maxlength of 500
  */
  address: {
    type: String,
    trim: true,
    maxlength: 500,
    default: "",
  },
});

// create zone model with zoneSchema defined above
const Zone = mongoose.model("Zone", zoneSchema);

function validate(req) {
  const schema = Joi.object({
    zoneName: Joi.string().min(5).max(100).trim().required(),
    description: Joi.string().max(500),
    address: Joi.string().max(500),
  }).unknown(true);
  return schema.validate(req);
}
//exporting zoneSchema and zone model to use in other modules
module.exports = {
  zoneSchema,
  Zone,
  validate,
};
