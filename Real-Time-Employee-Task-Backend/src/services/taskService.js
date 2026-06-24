const { db } = require('./firebaseService');
const createError = require('../utils/createError')
const getTasksByEmployee = async (employeeId) => {
  const taskByEmployeeId = await db.collection('tasks')
    .where('employeeId', '==', employeeId)
    .get();
  return taskByEmployeeId.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

const getTasksByEmployeeId = async (employeeId, page = 1, limit = 10) => {
  const snapshot = await db.collection('tasks')
    .where('employeeId', '==', employeeId)
    .get()
  const all = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  const total = all.length
  const data = all.slice((page - 1) * limit, page * limit)
  return { data, total, totalPages: Math.ceil(total / limit) }
}

const markTaskDone = async (taskId, employeeId) => {
  const taskById = await db.collection('tasks').doc(taskId).get();
  if (!taskById.exists) {
    throw createError(404, "Task not found");
  }
  if (taskById.data().employeeId !== employeeId) {
    throw createError(403, "Not your task");
  }
  await db.collection('tasks').doc(taskId).update({ status: 'done', completedAt: Date.now() });
  return { success: true };
};
const createTask = async (title, description, priority, employeeId) => {
  const newTask = await db.collection('tasks').add({
    title,
    description,
    priority,
    employeeId,
    status: 'pending',
    createdAt: Date.now(),
  });
  return { success: true, taskId: newTask.id };
};

module.exports = { getTasksByEmployee, markTaskDone, createTask, getTasksByEmployeeId };