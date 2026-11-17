import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./features/auth/hooks/useAuth";
import { WebSocketProvider } from "./features/notifications/hooks/useWebSocket";

import GlobalLayout from "./layouts/GlobalLayout";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import RegisterForm from "./pages/Register";
import ProfilePage from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import NotificationDetails from "./features/notifications/components/NotificationDetails";
import Circles from "./features/circles/components/Circles";
import CreateCircle from "./features/circles/components/CreateCircle";
import JoinCircle from "./features/circles/components/JoinCircle";
import CircleRequests from "./features/circles/components/CircleRequests";
import MyCircles from "./features/circles/components/MyCircles";
import { Navigate } from "react-router-dom";
import About from "./features/circles/components/About";

import Wallet from "./pages/Wallet"
import Pool from "./pages/Pool"
import AdminPool from "./pages/AdminPool"

export default function App() {
  return (
    <AuthProvider>
      <WebSocketProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<GlobalLayout />}>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<RegisterForm />} />
              {/* <Route path="/verify-email" element={<VerifyEmailPage />} /> */}

              {/* <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<ProfilePage />} /> */}

                {/* Shared / Dynamic Routes */}
                {/* <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/notifications" element={<NotificationDetails />} />
                <Route
                  path="/analytics"
                  element={
                    <div className="p-8 text-white">
                      Analytics Component
                    </div>
                  }
                /> */}

                {/* Member Specific Routes */}
                <Route
                  path="/wallet"
                  element={
                    <div className="p-8 text-white">
                      Wallet Component
                    </div>
                  }
                />
                <Route
                  path="/pool"
                  element={
                    <div className="p-8 text-white">
                      Pool Component
                    </div>
                  }
                />
                <Route
                  path="/loans"
                  element={
                    <div className="p-8 text-white">
                      Loans Component
                    </div>
                  }
                />
            </Route> */}
            
            {/* Shared / Dynamic Routes */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/notifications" element={<div className="p-8 text-white">Notifications Component</div>} />
            <Route path="/analytics" element={<div className="p-8 text-white">Analytics Component</div>} />
            
            {/* Member Specific Routes */}
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/pool" element={<Pool />} />
            <Route path="/loans" element={<div className="p-8 text-white">Loans Component</div>} />
            
            {/* Admin Specific Routes */}
            <Route path="/review" element={<div className="p-8 text-white">Review Queue Component</div>} />
            <Route path="/admin/users" element={<div className="p-8 text-white">Manage Users Component</div>} />
            <Route path="/admin/policies" element={<div className="p-8 text-white">Loan Policies Component</div>} />
            <Route path="/admin/time" element={<div className="p-8 text-white">Demo Clock Component</div>} />
            <Route path="/admin/pool" element={<AdminPool />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </WebSocketProvider>
    </AuthProvider>
  );
}
