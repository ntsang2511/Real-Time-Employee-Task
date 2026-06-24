import api from "./axiosClient";

export const sendEmployeeOTP = (email) => api.post("/employee/login-email", { email });
export const verifyEmployeeOTP = (email, accessCode) => api.post("/employee/validate-access-code", { email, accessCode });
export const setupAccount = (employeeId, password) => api.post("/employee/setup-account", { employeeId, password });
export const loginWithPassword = (email, password) => api.post("/employee/login-password", { email, password });
export const getProfile = () => api.get("/employee/profile");
export const logoutEmployee = () => api.get("/employee/logout")
export const checkSetupToken = (employeeId) => api.get(`/employee/check-setup/${employeeId}`)
export const updateProfile = (data) => api.put("/employee/profile", data);