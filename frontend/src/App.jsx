import { Routes, Route } from "react-router-dom";
import "./App.css";
import "./index.css";
import ProtectedRoute from "./utils/protectedRoute";
import PublicRoute from "./utils/publicRoute";
import Navbar from "./navbar/navbar";
import LoginPage from "./pages/loginPage";
import RegisterPage from "./pages/registerPage";
import NurseDashboard from "./pages/nurseDashboard";
import PatientDashboard from "./pages/patientDashboard";
import HomePage from "./pages/landingPage";
import FindNursePage from "./pages/findANursePage";
import NurseProfilePage from "./pages/nurseProfilePage";
import NurseSlotsManager from "./pages/nurseSlotManager";
import NurseSlotsPage from "./pages/nurseSlotsPage";
import Footer from "./footer/footer";

export default function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Navbar />
      <div style={{ flex: 1, padding: 20 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />
          <Route
            path="/patient/dashboard"
            element={
              <ProtectedRoute role="patient">
                <PatientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/find-nurses"
            element={
              <ProtectedRoute role="patient">
                <FindNursePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/nurse/dashboard"
            element={
              <ProtectedRoute role="nurse">
                <NurseDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/nurse/profile"
            element={
              <ProtectedRoute role="nurse">
                <NurseProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/nurse/slots"
            element={
              <ProtectedRoute role="nurse">
                <NurseSlotsManager />
              </ProtectedRoute>
            }
          />
          <Route path="/nurse/:nurseId/slots" element={<NurseSlotsPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}

