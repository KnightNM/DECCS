import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global 401 handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// --- Auth ---
export const login = (email, password) => {
  const form = new URLSearchParams();
  form.append("username", email);
  form.append("password", password);
  return api.post("/auth/login", form, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
};
export const getMe = () => api.get("/auth/me"); 

// --- Evidence ---
export const getEvidence = () => api.get("/evidence");
export const getEvidenceById = (id) => api.get(`/evidence/${id}`);
export const createEvidence = (data) => api.post("/evidence", data);
export const uploadEvidenceFile = (evidenceId, file) => {
  const form = new FormData();
  form.append("file", file);
  return api.post(`/evidence/${evidenceId}/files`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const getEvidenceFiles = (evidenceId) =>
  api.get(`/evidence/${evidenceId}/files`);
export const downloadFile = (evidenceId, fileId) =>
  api.get(`/evidence/${evidenceId}/files/${fileId}/download`, {
    responseType: "blob",
  });
export const verifyFile = (evidenceId, fileId) =>
  api.post(`/evidence/${evidenceId}/verify/${fileId}`);

// --- Transfers ---
export const getTransfers = () => api.get("/transfer");
export const createTransfer = (data) => api.post("/transfer", data);
export const resolveTransfer = (transferId, status) =>
  api.patch(`/transfer/${transferId}`, { status });

// --- Logs ---
export const getCustodyLogs = (evidenceId) => api.get(`/logs/${evidenceId}`);

// --- Admin ---
export const getUsers = () => api.get("/admin/users");
export const createUser = (data) => api.post("/admin/users", data);

export default api;