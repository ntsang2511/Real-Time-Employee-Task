import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});
let ownerAccessToken = null;
let employeeAccessToken = null;

api.interceptors.request.use((config) => {
  const isOwnerRequest = config.url.startsWith("/owner");
  const isEmployeeRequest = config.url.startsWith("/employee");

  const token = isOwnerRequest
    ? ownerAccessToken
    : isEmployeeRequest
      ? employeeAccessToken
      : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    if (
      error.response?.status !== 401 ||
      original._retry ||
      original.url.includes('refresh-token')
    ) {
      return Promise.reject(error)
    }

    original._retry = true
    try {
      const isOwner = original.url.startsWith("/owner")
      const endpoint = isOwner ? "/owner/refresh-token" : "/employee/refresh-token"

      const { data } = await axios.post(
        `http://localhost:5000/api${endpoint}`,
        {},
        { withCredentials: true }
      )

      if (isOwner) setOwnerAccessToken(data.accessToken)
      else setEmployeeAccessToken(data.accessToken)

      original.headers.Authorization = `Bearer ${data.accessToken}`
      return api(original)
    } catch {
      const isOwner = original.url.startsWith("/owner")
      if (isOwner) {
        ownerAccessToken = null
        window.location.href = "/owner/login"
      } else {
        employeeAccessToken = null
        window.location.href = "/employee/login"
      }
      return Promise.reject(error)
    }
  }
)
export const setOwnerAccessToken = (token) => {
  ownerAccessToken = token;
};
export const setEmployeeAccessToken = (token) => {
  employeeAccessToken = token;
};
export default api;
