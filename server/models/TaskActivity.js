const mongoose = require("mongoose");

const taskActivitySchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    comment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaskComment",
      default: null,
    },
    action: {
      type: String,
      enum: ["created", "updated", "commented", "deleted"],
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  },
);

taskActivitySchema.index({ task: 1, createdAt: -1 });

module.exports = mongoose.model("TaskActivity", taskActivitySchema);
