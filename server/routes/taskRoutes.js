const express = require("express");
const Task = require("../models/Task");
const TaskComment = require("../models/TaskComment");
const TaskActivity = require("../models/TaskActivity");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// GET all tasks belonging to the logged-in user
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// CREATE task
router.post("/", async (req, res) => {
  try {
    const { title, category, status, priority, dueDate } = req.body;

    const task = await Task.create({
      user: req.user.id,
      title,
      category,
      status,
      priority,
      dueDate,
    });

    await TaskActivity.create({
      task: task._id,
      user: req.user.id,
      action: "created",
      description: "Created this task",
    });

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// GET a single task belonging to the logged-in user
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});
// UPDATE task
router.put("/:id", async (req, res) => {
  try {
    const { title, category, status, priority, dueDate } = req.body;

    const existingTask = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const completedAt =
      status === "Completed"
        ? existingTask.status === "Completed"
          ? existingTask.completedAt
          : new Date()
        : null;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { title, category, status, priority, dueDate, completedAt },
      { new: true, runValidators: true },
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    await TaskActivity.create({
      task: task._id,
      user: req.user.id,
      action: "updated",
      description: "Updated task details",
    });

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE task
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    await TaskComment.deleteMany({ task: task._id });
    await TaskActivity.deleteMany({ task: task._id });

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});


// GET comments for a task
router.get("/:id/comments", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const comments = await TaskComment.find({
      task: task._id,
    })
      .populate("user", "name")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// CREATE a comment on a task
router.post("/:id/comments", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const content = req.body.content?.trim();

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    if (content.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 1000 characters",
      });
    }

    const comment = await TaskComment.create({
      task: task._id,
      user: req.user.id,
      content,
    });

    await TaskActivity.create({
      task: task._id,
      user: req.user.id,
      comment: comment._id,
      action: "commented",
      description: "Added a comment",
    });

    await comment.populate("user", "name");

    res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE own comment from a task
router.delete("/:id/comments/:commentId", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const comment = await TaskComment.findOneAndDelete({
      _id: req.params.commentId,
      task: task._id,
      user: req.user.id,
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or you cannot delete it",
      });
    }

    await TaskActivity.deleteMany({
      comment: comment._id,
      task: task._id,
      user: req.user.id,
    });

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// GET activity timeline for a task
router.get("/:id/activity", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const activities = await TaskActivity.find({
      task: task._id,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});
module.exports = router;


