const taskService = require('../services/taskService');
const {getIO} = require('../socket')
const getMyTasks = async (req, res) => {
  try {
    const tasks = await taskService.getTasksByEmployee(req.user.id);
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
};

const markDone = async (req, res) => {
  try {
    const isDone = await taskService.markTaskDone(req.params.id, req.user.id);
    res.json(isDone);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: 'Failed to update task' });
  }
};

const createTaskForEmployee = async (req, res) => {
  const { title, description, priority, employeeId } = req.body;
  if (!title || !employeeId) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  try {
    const createdTask = await taskService.createTask(title, description, priority, employeeId);
    const io = getIO()
    io.to(`employee_${employeeId}`).emit('new_task', createdTask);
    res.status(201).json(createdTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create task' });
  }
};

module.exports = { getMyTasks, markDone, createTaskForEmployee };