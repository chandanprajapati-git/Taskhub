import * as taskService from '../services/taskService.js';

export async function create(request, response, next) {
  try {
    const task = await taskService.createTask(request.user.id, request.body);
    response.status(201).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function list(request, response, next) {
  try {
    const tasks = await taskService.getTasks(request.user.id);
    response.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
}

export async function getOne(request, response, next) {
  try {
    const task = await taskService.getTask(request.user.id, request.params.id);
    response.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function update(request, response, next) {
  try {
    const task = await taskService.updateTask(request.user.id, request.params.id, request.body);
    response.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(request, response, next) {
  try {
    const task = await taskService.updateTaskStatus(request.user.id, request.params.id, request.body.status);
    response.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function remove(request, response, next) {
  try {
    await taskService.deleteTask(request.user.id, request.params.id);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
}
