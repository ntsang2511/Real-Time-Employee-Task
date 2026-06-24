import api from "./axiosClient";

export const sendOwnerOTP = (phoneNumber) => api.post("/owner/create-access-code", { phoneNumber });
export const verifyOwnerOTP = (phoneNumber, accessCode) => api.post("/owner/validate-access-code", { phoneNumber, accessCode });
export const getEmployees = () => api.get("/owner/employees");
export const logoutOwnerApi = () => api.post("/owner/logout")
export const createEmployee = (data) => api.post("/owner/employees", data);
export const updateEmployee = (id, data) => api.put(`/owner/employees/${id}`, data);
export const deleteEmployee = (id) => api.delete(`/owner/employees/${id}`);
export const getEmployeeTasksById = (id) => api.get(`/owner/employees/${id}/tasks`)
export const setEmployeeSchedule = (id, schedule) => api.put(`/owner/employees/${id}/schedule`, { schedule });