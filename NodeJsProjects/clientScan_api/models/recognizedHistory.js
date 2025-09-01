const mongoose = require("mongoose");
const Joi = require("joi");

const recognizedHistorySchema = new mongoose.Schema({
  csId: {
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
  userId: {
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
    datatype will be DATE with default value
    it must be not null
    */
  startTime: {
    type: Date,
    required: true,
    default: Date.now(),
  },
  endTime: {
    type: Date,
  },
  /*
   datatype will be number, by default it will
   be 0 and it must be null with min value allowed 0
  */
  maxMatchScore: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  /*
   datatype will be number, by default it will
   be 0 and it must be null with min value allowed 0
  */
  matchCount: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  /*
    datatype will be string with max length allowed is 50
    and it must be not null
  */
  faceImageName: {
    type: String,
    maxlength: 50,
    required: true,
    trim: true,
  },
});

const RecognizedHistory = mongoose.model(
  "RecognizedHistory",
  recognizedHistorySchema
);

function validate(req) {
  const schema = Joi.object({
    csId: Joi.string().guid().required(),
    userId: Joi.string().guid().required(),
    // faceImageName: Joi.string().max(50).required(),
  });
  return schema.validate(req);
}
module.exports = {
  recognizedHistorySchema,
  RecognizedHistory,
  validate,
};
