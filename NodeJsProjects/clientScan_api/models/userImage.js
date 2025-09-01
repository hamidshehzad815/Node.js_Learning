const mongoose = require("mongoose");
const Joi = require("joi");

const userImageSchema = new mongoose.Schema({
  /*
            datatype of userId will be string,it must be unique and
            it's value must not null and it's length will be 32 char long
        */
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
  image: {
    type: String,
    required: true,
  },
});

const UserImage = mongoose.model("UserImage", userImageSchema);

function validate(req) {
  const schema = Joi.object({
    image: Joi.string().required(),
    userId: Joi.string().guid().required(),
  }).unknown(true);
  return schema.validate(req);
}
module.exports = {
  userImageSchema,
  UserImage,
  validate,
};
