const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const jwt = require("jsonwebtoken");
require("dotenv").config({ path: require("node:path").join(__dirname, "../.env") });
const app = require("../server");
const Task = require("../models/Task");
const TaskComment = require("../models/TaskComment");
const TaskActivity = require("../models/TaskActivity");
const Session = require("../models/Session");

const userId = "507f1f77bcf86cd799439011";
const sessionId = "507f1f77bcf86cd799439012";
const taskId = "507f1f77bcf86cd799439013";

const createAccessToken = () =>
  jwt.sign({ userId, sessionId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "10m",
  });

const mockAuthenticatedSession = (t) => {
  t.mock.method(Session, "findOne", async () => ({
    _id: sessionId,
    userId,
    revokedAt: null,
    expiresAt: new Date(Date.now() + 60_000),
  }));
};

const authenticatedRequest = () => {
  const authorization = `Bearer ${createAccessToken()}`;
  return {
    get: (path) => request(app).get(path).set("Authorization", authorization),
    post: (path) => request(app).post(path).set("Authorization", authorization),
    put: (path) => request(app).put(path).set("Authorization", authorization),
    delete: (path) => request(app).delete(path).set("Authorization", authorization),
  };
};

test("GET /api/tasks rejects requests without an access token", async () => {
  const response = await request(app).get("/api/tasks");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Authentication required");
});

test("GET /api/tasks returns only tasks belonging to the authenticated user", async (t) => {
  mockAuthenticatedSession(t);

  const tasks = [
    {
      _id: taskId,
      user: userId,
      title: "Complete backend tests",
      category: "Development",
      status: "In Progress",
      priority: "High",
      dueDate: "2026-12-31",
    },
  ];

  let capturedQuery;

  t.mock.method(Task, "find", (query) => {
    capturedQuery = query;
    return {
      sort: async () => tasks,
    };
  });

  const response = await authenticatedRequest().get("/api/tasks");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.count, 1);
  assert.equal(response.body.data[0].title, "Complete backend tests");
  assert.equal(capturedQuery.user, userId);
});

test("POST /api/tasks creates a task and records its activity", async (t) => {
  mockAuthenticatedSession(t);

  let createdTask;
  let createdActivity;

  t.mock.method(Task, "create", async (data) => {
    createdTask = { _id: taskId, ...data };
    return createdTask;
  });

  t.mock.method(TaskActivity, "create", async (data) => {
    createdActivity = data;
    return data;
  });

  const response = await authenticatedRequest()
    .post("/api/tasks")
    .send({
      title: "Write backend tests",
      category: "Development",
      status: "Pending",
      priority: "High",
      dueDate: "2026-12-31",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.title, "Write backend tests");
  assert.equal(createdTask.user, userId);
  assert.equal(createdActivity.task, taskId);
  assert.equal(createdActivity.user, userId);
  assert.equal(createdActivity.action, "created");
  assert.equal(createdActivity.description, "Created this task");
});

test("GET /api/tasks/:id returns a task belonging to the authenticated user", async (t) => {
  mockAuthenticatedSession(t);

  let capturedQuery;

  t.mock.method(Task, "findOne", async (query) => {
    capturedQuery = query;
    return {
      _id: taskId,
      user: userId,
      title: "Review API tests",
      status: "Pending",
      priority: "Medium",
    };
  });

  const response = await authenticatedRequest().get(`/api/tasks/${taskId}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.title, "Review API tests");
  assert.equal(capturedQuery._id, taskId);
  assert.equal(capturedQuery.user, userId);
});

test("GET /api/tasks/:id returns 404 when the task does not belong to the user", async (t) => {
  mockAuthenticatedSession(t);

  let capturedQuery;

  t.mock.method(Task, "findOne", async (query) => {
    capturedQuery = query;
    return null;
  });

  const response = await authenticatedRequest().get(`/api/tasks/${taskId}`);

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Task not found");
  assert.equal(capturedQuery._id, taskId);
  assert.equal(capturedQuery.user, userId);
});

test("PUT /api/tasks/:id updates a task and records its activity", async (t) => {
  mockAuthenticatedSession(t);

  const existingTask = {
    _id: taskId,
    user: userId,
    status: "Pending",
    completedAt: null,
  };

  const updatedTask = {
    _id: taskId,
    user: userId,
    title: "Updated task title",
    category: "Development",
    status: "In Progress",
    priority: "High",
    dueDate: "2026-12-31",
    completedAt: null,
  };

  let capturedQuery;
  let capturedUpdate;
  let createdActivity;

  t.mock.method(Task, "findOne", async () => existingTask);

  t.mock.method(Task, "findOneAndUpdate", async (query, update) => {
    capturedQuery = query;
    capturedUpdate = update;
    return updatedTask;
  });

  t.mock.method(TaskActivity, "create", async (data) => {
    createdActivity = data;
    return data;
  });

  const response = await authenticatedRequest()
    .put(`/api/tasks/${taskId}`)
    .send({
      title: "Updated task title",
      category: "Development",
      status: "In Progress",
      priority: "High",
      dueDate: "2026-12-31",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.title, "Updated task title");
  assert.equal(capturedQuery._id, taskId);
  assert.equal(capturedQuery.user, userId);
  assert.equal(capturedUpdate.status, "In Progress");
  assert.equal(createdActivity.action, "updated");
  assert.equal(createdActivity.task, taskId);
});

test("PUT /api/tasks/:id sets completedAt when a task is completed", async (t) => {
  mockAuthenticatedSession(t);

  const existingTask = {
    _id: taskId,
    user: userId,
    status: "In Progress",
    completedAt: null,
  };

  let capturedUpdate;

  t.mock.method(Task, "findOne", async () => existingTask);

  t.mock.method(Task, "findOneAndUpdate", async (_query, update) => {
    capturedUpdate = update;
    return { _id: taskId, ...update };
  });

  t.mock.method(TaskActivity, "create", async (data) => data);

  const response = await authenticatedRequest()
    .put(`/api/tasks/${taskId}`)
    .send({
      title: "Finish backend tests",
      category: "Development",
      status: "Completed",
      priority: "High",
      dueDate: "2026-12-31",
    });

  assert.equal(response.status, 200);
  assert.ok(capturedUpdate.completedAt instanceof Date);
  assert.ok(response.body.data.completedAt);
});

test("PUT /api/tasks/:id preserves completedAt when an already completed task is updated", async (t) => {
  mockAuthenticatedSession(t);

  const originalCompletedAt = new Date("2026-12-20T10:00:00.000Z");
  const existingTask = {
    _id: taskId,
    user: userId,
    status: "Completed",
    completedAt: originalCompletedAt,
  };

  let capturedUpdate;

  t.mock.method(Task, "findOne", async () => existingTask);

  t.mock.method(Task, "findOneAndUpdate", async (_query, update) => {
    capturedUpdate = update;
    return { _id: taskId, ...update };
  });

  t.mock.method(TaskActivity, "create", async (data) => data);

  const response = await authenticatedRequest()
    .put(`/api/tasks/${taskId}`)
    .send({
      title: "Update completed task details",
      category: "Development",
      status: "Completed",
      priority: "Medium",
      dueDate: "2026-12-31",
    });

  assert.equal(response.status, 200);
  assert.equal(capturedUpdate.completedAt, originalCompletedAt);
  assert.equal(
    new Date(response.body.data.completedAt).toISOString(),
    originalCompletedAt.toISOString(),
  );
});

test("PUT /api/tasks/:id clears completedAt when a completed task is reopened", async (t) => {
  mockAuthenticatedSession(t);

  const existingTask = {
    _id: taskId,
    user: userId,
    status: "Completed",
    completedAt: new Date("2026-12-20T10:00:00.000Z"),
  };

  let capturedUpdate;

  t.mock.method(Task, "findOne", async () => existingTask);

  t.mock.method(Task, "findOneAndUpdate", async (_query, update) => {
    capturedUpdate = update;
    return { _id: taskId, ...update };
  });

  t.mock.method(TaskActivity, "create", async (data) => data);

  const response = await authenticatedRequest()
    .put(`/api/tasks/${taskId}`)
    .send({
      title: "Reopened task",
      category: "Development",
      status: "Pending",
      priority: "Medium",
      dueDate: "",
    });

  assert.equal(response.status, 200);
  assert.equal(capturedUpdate.completedAt, null);
  assert.equal(response.body.data.completedAt, null);
});

test("PUT /api/tasks/:id returns 404 when the task does not belong to the user", async (t) => {
  mockAuthenticatedSession(t);

  const updateMock = t.mock.method(Task, "findOne", async () => null);
  const findOneAndUpdateMock = t.mock.method(
    Task,
    "findOneAndUpdate",
    async () => {
      throw new Error("Update should not be called");
    },
  );

  const response = await authenticatedRequest()
    .put(`/api/tasks/${taskId}`)
    .send({
      title: "Unauthorized update",
      category: "Development",
      status: "Pending",
      priority: "Low",
      dueDate: "",
    });

  assert.equal(response.status, 404);
  assert.equal(response.body.message, "Task not found");
  assert.equal(updateMock.mock.callCount(), 1);
  assert.equal(findOneAndUpdateMock.mock.callCount(), 0);
});

test("DELETE /api/tasks/:id deletes the task and its related comments and activities", async (t) => {
  mockAuthenticatedSession(t);

  let taskQuery;
  let commentQuery;
  let activityQuery;

  t.mock.method(Task, "findOneAndDelete", async (query) => {
    taskQuery = query;
    return { _id: taskId, user: userId };
  });

  t.mock.method(TaskComment, "deleteMany", async (query) => {
    commentQuery = query;
    return { deletedCount: 2 };
  });

  t.mock.method(TaskActivity, "deleteMany", async (query) => {
    activityQuery = query;
    return { deletedCount: 3 };
  });

  const response = await authenticatedRequest().delete(`/api/tasks/${taskId}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, "Task deleted successfully");
  assert.equal(taskQuery._id, taskId);
  assert.equal(taskQuery.user, userId);
  assert.equal(commentQuery.task, taskId);
  assert.equal(activityQuery.task, taskId);
});

test("DELETE /api/tasks/:id returns 404 when the task does not belong to the user", async (t) => {
  mockAuthenticatedSession(t);

  const deleteMock = t.mock.method(Task, "findOneAndDelete", async () => null);
  const commentMock = t.mock.method(TaskComment, "deleteMany", async () => ({}));
  const activityMock = t.mock.method(TaskActivity, "deleteMany", async () => ({}));

  const response = await authenticatedRequest().delete(`/api/tasks/${taskId}`);

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Task not found");
  assert.equal(deleteMock.mock.callCount(), 1);
  assert.equal(commentMock.mock.callCount(), 0);
  assert.equal(activityMock.mock.callCount(), 0);
});

test("GET /api/tasks/:id/comments returns populated comments for an owned task", async (t) => {
  mockAuthenticatedSession(t);

  const comments = [
    {
      _id: "507f1f77bcf86cd799439014",
      content: "Working on this task",
      user: { _id: userId, name: "Test User" },
    },
  ];

  let taskQuery;
  let commentQuery;
  let populateFields;
  let sortFields;

  t.mock.method(Task, "findOne", async (query) => {
    taskQuery = query;
    return { _id: taskId, user: userId };
  });

  t.mock.method(TaskComment, "find", (query) => {
    commentQuery = query;
    return {
      populate: (fields) => {
        populateFields = fields;
        return {
          sort: async (fields) => {
            sortFields = fields;
            return comments;
          },
        };
      },
    };
  });

  const response = await authenticatedRequest().get(`/api/tasks/${taskId}/comments`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.count, 1);
  assert.equal(response.body.data[0].content, "Working on this task");
  assert.equal(taskQuery.user, userId);
  assert.equal(commentQuery.task, taskId);
  assert.equal(populateFields, "user");
  assert.deepEqual(sortFields, { createdAt: 1 });
});

test("POST /api/tasks/:id/comments creates a comment and records its activity", async (t) => {
  mockAuthenticatedSession(t);

  const commentId = "507f1f77bcf86cd799439014";
  let taskQuery;
  let commentData;
  let activityData;
  let populatedFields;

  t.mock.method(Task, "findOne", async (query) => {
    taskQuery = query;
    return { _id: taskId, user: userId };
  });

  t.mock.method(TaskComment, "create", async (data) => {
    commentData = data;
    return {
      _id: commentId,
      ...data,
      populate: async (fields) => {
        populatedFields = fields;
        return {
          _id: commentId,
          ...data,
          user: { _id: userId, name: "Test User" },
        };
      },
    };
  });

  t.mock.method(TaskActivity, "create", async (data) => {
    activityData = data;
    return data;
  });

  const response = await authenticatedRequest()
    .post(`/api/tasks/${taskId}/comments`)
    .send({ content: "  This task is progressing well.  " });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.content, "This task is progressing well.");
  assert.equal(taskQuery.user, userId);
  assert.equal(commentData.task, taskId);
  assert.equal(commentData.user, userId);
  assert.equal(commentData.content, "This task is progressing well.");
  assert.equal(activityData.comment, commentId);
  assert.equal(activityData.action, "commented");
  assert.equal(populatedFields, "user");
});

test("POST /api/tasks/:id/comments rejects empty comments", async (t) => {
  mockAuthenticatedSession(t);

  t.mock.method(Task, "findOne", async () => ({
    _id: taskId,
    user: userId,
  }));

  const commentMock = t.mock.method(TaskComment, "create", async () => ({}));
  const activityMock = t.mock.method(TaskActivity, "create", async () => ({}));

  const response = await authenticatedRequest()
    .post(`/api/tasks/${taskId}/comments`)
    .send({ content: "     " });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Comment cannot be empty");
  assert.equal(commentMock.mock.callCount(), 0);
  assert.equal(activityMock.mock.callCount(), 0);
});

test("POST /api/tasks/:id/comments rejects comments exceeding 1000 characters", async (t) => {
  mockAuthenticatedSession(t);

  t.mock.method(Task, "findOne", async () => ({
    _id: taskId,
    user: userId,
  }));

  const commentMock = t.mock.method(TaskComment, "create", async () => ({}));
  const activityMock = t.mock.method(TaskActivity, "create", async () => ({}));

  const response = await authenticatedRequest()
    .post(`/api/tasks/${taskId}/comments`)
    .send({ content: "a".repeat(1001) });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Comment cannot exceed 1000 characters");
  assert.equal(commentMock.mock.callCount(), 0);
  assert.equal(activityMock.mock.callCount(), 0);
});

test("DELETE /api/tasks/:id/comments/:commentId deletes the user's comment and its activity", async (t) => {
  mockAuthenticatedSession(t);

  const commentId = "507f1f77bcf86cd799439014";
  let taskQuery;
  let commentQuery;
  let activityQuery;

  t.mock.method(Task, "findOne", async (query) => {
    taskQuery = query;
    return { _id: taskId, user: userId };
  });

  t.mock.method(TaskComment, "findOneAndDelete", async (query) => {
    commentQuery = query;
    return { _id: commentId, task: taskId, user: userId };
  });

  t.mock.method(TaskActivity, "deleteMany", async (query) => {
    activityQuery = query;
    return { deletedCount: 1 };
  });

  const response = await authenticatedRequest()
    .delete(`/api/tasks/${taskId}/comments/${commentId}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, "Comment deleted successfully");
  assert.equal(taskQuery.user, userId);
  assert.equal(commentQuery._id, commentId);
  assert.equal(commentQuery.task, taskId);
  assert.equal(commentQuery.user, userId);
  assert.equal(activityQuery.comment, commentId);
  assert.equal(activityQuery.task, taskId);
  assert.equal(activityQuery.user, userId);
});

test("DELETE /api/tasks/:id/comments/:commentId rejects missing or unauthorized comments", async (t) => {
  mockAuthenticatedSession(t);

  const commentId = "507f1f77bcf86cd799439014";

  t.mock.method(Task, "findOne", async () => ({
    _id: taskId,
    user: userId,
  }));

  t.mock.method(TaskComment, "findOneAndDelete", async () => null);

  const activityMock = t.mock.method(TaskActivity, "deleteMany", async () => ({
    deletedCount: 0,
  }));

  const response = await authenticatedRequest()
    .delete(`/api/tasks/${taskId}/comments/${commentId}`);

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(
    response.body.message,
    "Comment not found or you cannot delete it"
  );
  assert.equal(activityMock.mock.callCount(), 0);
});

test("GET /api/tasks/:id/activity returns populated task activities", async (t) => {
  mockAuthenticatedSession(t);

  const activities = [
    {
      _id: "507f1f77bcf86cd799439015",
      action: "updated",
      description: "Updated task details",
      user: { _id: userId, name: "Test User" },
    },
  ];

  let taskQuery;
  let activityQuery;
  let populateFields;
  let sortOptions;

  t.mock.method(Task, "findOne", async (query) => {
    taskQuery = query;
    return { _id: taskId, user: userId };
  });

  t.mock.method(TaskActivity, "find", (query) => {
    activityQuery = query;

    return {
      populate: (fields) => {
        populateFields = fields;

        return {
          sort: async (options) => {
            sortOptions = options;
            return activities;
          },
        };
      },
    };
  });

  const response = await authenticatedRequest()
    .get(`/api/tasks/${taskId}/activity`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.length, 1);
  assert.equal(response.body.data[0].action, "updated");
  assert.equal(response.body.data[0].user.name, "Test User");
  assert.equal(taskQuery.user, userId);
  assert.equal(activityQuery.task, taskId);
  assert.equal(populateFields, "user");
  assert.deepEqual(sortOptions, { createdAt: -1 });
});

test("GET /api/tasks/:id/activity rejects access to a task owned by another user", async (t) => {
  mockAuthenticatedSession(t);

  let activityFindCalled = false;

  t.mock.method(Task, "findOne", async () => null);

  t.mock.method(TaskActivity, "find", () => {
    activityFindCalled = true;
    return [];
  });

  const response = await authenticatedRequest()
    .get(`/api/tasks/${taskId}/activity`);

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Task not found");
  assert.equal(activityFindCalled, false);
});

test("GET /api/tasks/:id/comments rejects access to a task owned by another user", async (t) => {
  mockAuthenticatedSession(t);

  let commentsFindCalled = false;

  t.mock.method(Task, "findOne", async () => null);

  t.mock.method(TaskComment, "find", () => {
    commentsFindCalled = true;
    return [];
  });

  const response = await authenticatedRequest()
    .get(`/api/tasks/${taskId}/comments`);

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Task not found");
  assert.equal(commentsFindCalled, false);
});

test("POST /api/tasks/:id/comments rejects comments on tasks owned by another user", async (t) => {
  mockAuthenticatedSession(t);

  t.mock.method(Task, "findOne", async () => null);

  const commentMock = t.mock.method(TaskComment, "create", async () => ({}));
  const activityMock = t.mock.method(TaskActivity, "create", async () => ({}));

  const response = await authenticatedRequest()
    .post(`/api/tasks/${taskId}/comments`)
    .send({ content: "This comment should not be saved." });

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Task not found");
  assert.equal(commentMock.mock.callCount(), 0);
  assert.equal(activityMock.mock.callCount(), 0);
});



