import axiosInstance from "./axiosInstance";

export const getPatients = () => {
  return axiosInstance.get("/patients");
};

export const createPatient = (data) => {
  return axiosInstance.post("/patients", data);
};

export const updatePatient = (id, data) => {
  return axiosInstance.put(`/patients/${id}`, data);
};

export const deletePatient = (id) => {
  return axiosInstance.delete(`/patients/${id}`);
};

export const getPatientHistory = (patientId) => {
  return axiosInstance.get(`/patients/${patientId}/history`);
};
// Health
export const getHealth = () => api.get("/health");

// Dentists
export const getDentists = () => {
  return axiosInstance.get("/dentists");
};

export const createDentist = (data) => {
  return axiosInstance.post("/dentists", data);
};

export const updateDentist = (id, data) => {
  return axiosInstance.put(`/dentists/${id}`, data);
};

export const deleteDentist = (id) => {
  return axiosInstance.delete(`/dentists/${id}`);
};
// Appointments
// Appointments

export const getAppointments = () => {
  return axiosInstance.get("/appointments");
};
export const getDailyAppointments = (date) => {
  return axiosInstance.get(`/reports/daily-appointments?date=${date}`);
};
export const getAppointmentsByDate = (date) => {
  return axiosInstance.get(`/appointments?date=${date}`);
};
export const createAppointment = (data) => {
  return axiosInstance.post("/appointments", data);
};

// Update only appointment status
export const updateAppointmentStatus = (id, status) => {
  return axiosInstance.patch(`/appointments/${id}/status`, { status });
};

// Update full appointment
export const updateAppointment = (id, data) => {
  return axiosInstance.patch(`/appointments/${id}`, data);
};

export const getDailyNextAppointments = (date) =>
  api.get(`/reports/daily-next-appointments?date=${date}`);

//æ
export const getDailyIncome = (date) => {
  return axiosInstance.get(`/reports/daily-income?date=${date}`);
};

export const getAppointmentById = (id) => {
  return axiosInstance.get(`/appointments/${id}`);
};

export const createPayment = (data) => {
  return axiosInstance.post("/payments", data);
};
export const createTreatment = (payload) => {
  return axiosInstance.post("/treatments", payload);
};