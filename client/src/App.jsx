import Welcome from "./pages/Welcome";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Onboarding from "./pages/Onboarding";
import Profile from "./pages/Profile";
import VoiceTest from "./pages/VoiceTest";
import Matches from "./pages/Matches";
import Chat from "./pages/Chat";
import Lessons from "./pages/Lessons";
import Call from "./pages/Call";
import ParentGate from "./components/ParentGate";
import Levels from "./pages/Levels";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/onboarding"
            element={<ProtectedRoute needsOnboarding={false}><Onboarding /></ProtectedRoute>}
          />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/voice-test" element={<ProtectedRoute><VoiceTest /></ProtectedRoute>} />
          <Route path="/matches" element={<ProtectedRoute><Matches /></ProtectedRoute>} />
          <Route path="/chat/:partnerId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          <Route path="/levels" element={<ProtectedRoute><ParentGate><Levels /></ParentGate></ProtectedRoute>} />
          <Route path="/lessons" element={<ProtectedRoute><ParentGate><Lessons /></ParentGate></ProtectedRoute>} />
          <Route path="/call/:partnerId" element={<ProtectedRoute><Call /></ProtectedRoute>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}



