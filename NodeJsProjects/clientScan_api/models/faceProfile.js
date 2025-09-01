const mongoose = require("mongoose");
const Joi = require("joi");
const { validate: isUuid } = require("uuid");
const { isValidObjectId } = require("mongoose");
const faceProfileSchema = new mongoose.Schema({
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
  name: {
    type: String,
    required: true,
    maxlength: 250,
    trim: true,
  },
  Date: {
    type: Date,
    default: Date.now(),
  },
  clientNotes: {
    type: String,
    maxlength: 500,
    trim: true,
    default: "",
  },
  selfExclusionPeriodStartDate: {
    type: Date,
    default: Date.now(),
  },
  selfExclusionPeriodEndDate: {
    type: Date,
  },
  email: {
    type: String,
    maxlength: 50,
    trim: true,
    default: "",
  },
  mobilePhoneNumber: {
    type: String,
    maxlength: 25,
    default: "",
  },
  address: {
    type: String,
    maxlength: 250,
    trim: true,
    default: "",
  },
  //TODO-DefaultImage
  userSource: {
    type: Number,
    required: true,
  },
  featureSaved: {
    type: Boolean,
    required: true,
  },
  dateCreated: {
    type: Date,
    required: true,
    default: Date.now(), //not sure
  },
  dateModified: {
    type: Date,
  },
});

const FaceProfile = mongoose.model("FaceProfile", faceProfileSchema);

function validate(req) {
  const schema = Joi.object({
    name: Joi.string().max(250).trim().required(),
    userSource: Joi.number().required(),
    featureSaved: Joi.boolean().required(),
    clientNotes: Joi.string().max(500),
    email: Joi.string().email(),
    mobilePhoneNumber: Joi.string().max(25),
    address: Joi.string().max(250),
  }).unknown(true);
  return schema.validate(req);
}

function validate_IDs(req) {
  const { customerId, zoneId } = req;

  if (!isValidObjectId(customerId)) {
    return { valid: false, message: "Invalid MongoDB ObjectId" };
  }

  // Validate UUID
  if (!isUuid(zoneId)) {
    return { valid: false, message: "Invalid UUID" };
  }

  // Both IDs are valid
  return { valid: true, message: "Both IDs are valid" };
}
module.exports = {
  faceProfileSchema,
  FaceProfile,
  validate,
  validate_IDs,
};
