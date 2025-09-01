const mongoose = require("mongoose");
const Joi = require("joi");
const reportDataSchema = new mongoose.Schema({
  /*
            datatype of csInstance will be string,it must be unique and
            it's value must not null and it's length will be 32 char long
        */
  CS_ID: {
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
  Date: {
    type: Date,
    required: true,
    default: Date.now(),
  },
  detectedDate: {
    type: Number,
    required: true,
    default: 0,
  },
  recognizedCount: {
    type: Number,
    required: true,
    default: 0,
  },
  modifiedTime: {
    type: Date,
    required: true,
    default: Date.now(),
  },
});

const ReportData = mongoose.model("ReportData", reportDataSchema);

function validate(req) {
  const schema = Joi.object({
    CS_ID: Joi.string().guid().required(),
  });
  return schema.validate(req);
}
module.exports = {
  reportDataSchema,
  ReportData,
  validate,
};
