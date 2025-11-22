// src/utils/api.js
import axios from "axios";

const BASE_URL = "http://127.0.0.1:5000";

const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use((config) => {
  // Inject token into every request if available
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function getNurses() {
  // Fetch all nurse profiles
  const res = await fetch(`${BASE_URL}/api/nurses/`);
  if (!res.ok) throw new Error("Failed to fetch nurses");
  return await res.json();
}

export async function getNurseSlots(nurseId) {
  // Fetch all availability slots for a nurse
  const res = await fetch(`${BASE_URL}/api/availability/nurse/${nurseId}`);
  if (!res.ok) throw new Error("Failed to fetch nurse slots");
  return await res.json();
}

export async function bookSlot(slotId) {
  // Book a specific availability slot
  const res = await api.post(`/api/availability/book/${slotId}`);
  return res.data;
}

export async function getMyNurseProfile() {
  // Retrieve logged-in nurse's profile
  const res = await api.get("/api/nurses/me");
  return res.data;
}

export async function saveMyNurseProfile(profile) {
  // Save or update nurse profile details
  const res = await api.post("/api/nurses/me", profile);
  return res.data;
}

export async function createSlot(slotData) {
  // Create a new availability slot for the logged-in nurse
  const res = await api.post("/api/availability/me", slotData);
  return res.data;
}

export async function getMySlots() {
  // Get all availability slots of logged-in nurse
  const res = await api.get("/api/availability/me");
  return res.data;
}

export async function getNurseBookings() {
  // Get all bookings where user is the nurse
  const res = await api.get("/api/bookings/nurse/me");
  return res.data;
}

export async function getPatientBookings() {
  // Get all bookings where user is the patient
  const res = await api.get("/api/bookings/patient/me");
  return res.data;
}

export async function deleteSlot(slotId) {
  // Remove a specific availability slot
  const res = await api.delete(`/api/availability/${slotId}`);
  return res.data;
}

export async function updateBookingStatus(bookingId, status) {
  // Update status (pending/confirmed/cancelled/completed) for a booking
  const res = await api.put(`/api/bookings/update-status/${bookingId}`, {
    status,
  });
  return res.data;
}

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Detect expired/invalid token and force logout
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem("token");
      localStorage.removeItem("userRole");
      localStorage.removeItem("userId");
      localStorage.removeItem("userName");

      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default api;
