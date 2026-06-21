import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5000/api" });
api.interceptors.request.use((config) => {
  const isOwnerRequest = config.url.startsWith("/owner");
  const isEmployeeRequest = config.url.startsWith("/employee");

  const token = isOwnerRequest
    ? localStorage.getItem("owner_token")
    : isEmployeeRequest
      ? localStorage.getItem("employee_token")
      : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api