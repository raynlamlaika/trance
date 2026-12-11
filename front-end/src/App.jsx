import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./features/auth/hooks/useAuth";
import { WebSocketProvider } from "./features/notifications/hooks/useWebSocket";

import GlobalLayout from "./layouts/GlobalLayout";
import LandingPage from "./pages/LandingPage";
import LoginForm from "./pages/Login";
import RegisterForm from "./pages/Register";
import ProfilePage from "./pages/Profile";
import Data from "./pages/Data";
import Wallet from "./pages/Wallet";
import Pool from "./pages/Pool";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import NotificationDetails from "./features/notifications/components/NotificationDetails";
import Circles from "./features/circles/components/Circles";
import CreateCircle from "./features/circles/components/CreateCircle";
import JoinCircle from "./features/circles/components/JoinCircle";
import CircleRequests from "./features/circles/components/CircleRequests";
import SchedulerCircles from "./features/circles/scheduler/SchedulerCircles";
import MyCircles from "./features/circles/components/MyCircles";
import About from "./features/circles/components/About";
import PublicProfilePage from "./pages/PublicProfilePage";
import AdminPool from "./pages/AdminPool";
import Loans from "./features/loan-svc/Loans";
import Friends from "./pages/Friends";
import ManageUsers from "./pages/ManageUsers";

const placeholder = (text) => <div className="p-8 text-white">{text}</div>;

export default function App() {
  return (
    <AuthProvider>
      <WebSocketProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<GlobalLayout />}>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginForm />} />
              <Route path="/register" element={<RegisterForm />} />
              <Route path="/users/:username" element={<PublicProfilePage />} />
              <Route element={<ProtectedRoute />}>
                {/* Shared routes */}
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/data" element={<Data />} />
                <Route path="/dashboard" element={<Navigate to="/data" replace />} />
                <Route path="/notifications" element={<NotificationDetails />} />
                <Route path="/analytics" element={<Navigate to="/data" replace />} />

                {/* Member routes */}
                <Route path="/circles" element={<Circles />}>
                  <Route index element={<Navigate to="create" replace />} />
                  <Route path="create" element={<CreateCircle />} />
                  <Route path="join" element={<JoinCircle />} />
                  <Route path="requests" element={<CircleRequests />} />
                  <Route path="circles" element={<MyCircles directory />} />
                  <Route path="schedule" element={<SchedulerCircles />} />
                  <Route path="chats" element={<MyCircles />} />
                  <Route path="about" element={<About />} />
                </Route>
                <Route path="/wallet" element={<Wallet />} />
                <Route path="/friends" element={<Friends />} />
                <Route path="/pool" element={<Pool />} />
                <Route path="/loans" element={<Loans />} />

                {/* Admin routes */}
                <Route path="/adminpool/:initTab" element={<AdminPool />} />
                <Route path="/admin/users" element={<ManageUsers />} />
                <Route path="/admin/policies" element={placeholder("Loan Policies Component")} />
                <Route path="/admin/time" element={placeholder("Demo Clock Component")} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </WebSocketProvider>
    </AuthProvider>
  );
}
