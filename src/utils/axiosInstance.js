import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

// Add token to every request if it exists
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

//Intercept responses to catch expired/invalid tokens
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response &&
      error.response.status === 401 &&
      error.response.data.detail === "Could not validate credentials"
    ) {
      // Token is invalid or expired → force logout
      localStorage.removeItem("token");
      window.location.href = "/"; // Redirect to login page
    }
    return Promise.reject(error); // Allow other errors to propagate
  }
);

export default axiosInstance;
