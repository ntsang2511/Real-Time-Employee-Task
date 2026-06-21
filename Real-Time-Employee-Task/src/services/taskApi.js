import api from "./axiosClient";

export const getMyTasks = () => api.get("/employee/tasks");
export const markTaskDone = (taskId) => api.put(`/employee/tasks/${taskId}/done`);
export const createTask = (data) => api.post("/owner/tasks", data);