import Task from '../models/Task.js';

function notFoundError() {
  const error = new Error('Task not found.');
  error.status = 404;
  return error;
}

function cleanTaskInput(input) {
  const update = {};
  if (input.title !== undefined) update.title = input.title.trim();
  if (input.description !== undefined) update.description = input.description.trim();
  if (input.status !== undefined) update.status = input.status;
  if (input.priority !== undefined) update.priority = input.priority;
  if (input.dueDate !== undefined) {
    update.dueDate = input.dueDate === '' || input.dueDate === null ? null : new Date(input.dueDate);
  }
  return update;
}

export async function createTask(userId, input) {
  const task = await Task.create({ ...cleanTaskInput(input), user: userId });
  return task;
}

export function getTasks(userId) {
  return Task.find({ user: userId }).sort({ createdAt: -1 });
}

export async function getTask(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, user: userId });
  if (!task) throw notFoundError();
  return task;
}

export async function updateTask(userId, taskId, input) {
  const task = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: cleanTaskInput(input) },
    { returnDocument: 'after', runValidators: true },
  );
  if (!task) throw notFoundError();
  return task;
}

export async function updateTaskStatus(userId, taskId, status) {
  const task = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: { status } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!task) throw notFoundError();
  return task;
}

export async function deleteTask(userId, taskId) {
  const task = await Task.findOneAndDelete({ _id: taskId, user: userId });
  if (!task) throw notFoundError();
}
