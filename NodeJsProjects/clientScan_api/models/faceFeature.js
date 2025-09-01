const mongoose = require("mongoose");
const Joi = require("joi");

const faceFeatrueSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  featureData: {
    //TODO
  },
  dateModified: {
    type: Date,
    required: true,
    default: Date.now(),
  },
  modifyingCSId: {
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
});

const FaceFeature = mongoose.model("FaceFeature", faceFeatrueSchema);

function validate(req) {
  const schema = Joi.object({
    customerId: Joi.string()
      .regex(/^[a-fA-F0-9]{24}$/)
      .required(),
    modifyingCSId: Joi.string().guid().required(),
  });
  return schema.validate(req);
}
module.exports = {
  faceFeatrueSchema,
  FaceFeature,
  validate,
};
