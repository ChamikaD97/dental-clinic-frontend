import { Routes, Route } from "react-router-dom";

import AppLayout from "./components/AppLayout";

import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Dentists from "./pages/Dentists";
import DailyAppointments from "./pages/DailyAppointments";
import DailyIncome from "./pages/DailyIncome";
import PatientHistory from "./pages/PatientHistory";
import Appointments from "./pages/Appointments";
import DailyQueue from "./pages/DailyQueue";
import ManageAppointment from "./pages/ManageAppointment";
import QueueDisplay from "./pages/QueueDisplay";
function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/dentists" element={<Dentists />} />
        <Route path="/daily-appointments" element={<DailyAppointments />} />
        <Route path="/daily-income" element={<DailyIncome />} />
        <Route path="/patient-history" element={<PatientHistory />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/daily-queue" element={<DailyQueue />} />
        <Route path="appointments/:id/manage" element={<ManageAppointment />} />
        <Route path="/queue-display" element={<QueueDisplay />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
