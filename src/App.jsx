import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AppointmentsPage from './pages/AppointmentsPage.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import PatientDashboard from './pages/PatientDashboard.jsx';
import ProfessionalDashboard from './pages/ProfessionalDashboard.jsx';
import RegisterPatient from './pages/RegisterPatient.jsx';
import SchedulesPage from './pages/SchedulesPage.jsx';
import UserCrudPage from './pages/UserCrudPage.jsx';
import WaitlistPage from './pages/WaitlistPage.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<RegisterPatient />} />

      <Route element={<ProtectedRoute allowedRoles={["patient"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/patient" element={<PatientDashboard />} />
          <Route path="/patient/schedules" element={<SchedulesPage />} />
          <Route path="/patient/history" element={<AppointmentsPage patientMode />} />
          <Route path="/patient/waitlist" element={<WaitlistPage patientMode />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["professional"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/professional" element={<ProfessionalDashboard />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/patients" element={<UserCrudPage role="patient" />} />
          <Route path="/admin/professionals" element={<UserCrudPage role="professional" />} />
          <Route path="/admin/admins" element={<UserCrudPage role="admin" />} />
          <Route path="/admin/schedules" element={<SchedulesPage adminMode />} />
          <Route path="/admin/appointments" element={<AppointmentsPage />} />
          <Route path="/admin/waitlist" element={<WaitlistPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
