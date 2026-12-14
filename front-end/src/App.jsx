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
import Social from "./pages/Social";
import FriendChat from "@/features/social/components/FriendChat";
import ManageUsers from "./pages/ManageUsers";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";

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
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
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
                <Route path="/social" element={<Social />}>
                  <Route index element={<Navigate to="friends" replace />} />
                  <Route path="friends" element={<Friends />} />
                  <Route path="chat" element={<FriendChat />} />
                </Route>
                <Route path="/friends" element={<Navigate to="/social/friends" replace />} />
                <Route path="/pool" element={<Pool />} />
                <Route path="/loans" element={<Loans />} />

                {/* Admin routes */}
                <Route path="/adminpool/:initTab" element={<AdminPool />} />
                <Route path="/admin/users" element={<ManageUsers />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </WebSocketProvider>
    </AuthProvider>
  );
}
