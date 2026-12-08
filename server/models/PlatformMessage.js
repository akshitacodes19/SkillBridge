const mongoose = require('mongoose');

const platformMessageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    readBy: {
      type: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }],
      default: [],
      select: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  'PlatformMessage',
  platformMessageSchema
);