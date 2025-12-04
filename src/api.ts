import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000/api/";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});

// -------- ACCOUNTS ----------
export const verifyAuth0Token = async (auth0Token: string) => {
  const response = await api.post("accounts/verifytoken/", { token: auth0Token });
  return response.data;
};

// -------- ATTENDANCE ----------
export const getAttendanceData = async (month: number, year: number, userId?: number) => {
  let url = `attendance/?month=${month}&year=${year}`;
  if (userId) url += `&user_id=${userId}`;
  const response = await api.get(url);
  return response.data;
};

export const getAttendanceSummaryData = async () => {
  const response = await api.get("attendance/monthly-summary/");
  return response.data;
};

// -------- LEAVE ----------
export const applyLeave = async (data: any) => {
  const response = await api.post("leave/apply/", data);
  return response.data;
};

export const getLeaveList = async () => {
  const response = await api.get("leave/my-leaves/");
  return response.data;
};

export const getLeaveBalance = async () => {
  const response = await api.get("leave/balance/");
  return response.data;
};

export default api;
