import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./features/auth/hooks/useAuth";
import { WebSocketProvider } from "./features/notifications/hooks/useWebSocket";

import GlobalLayout from "./layouts/GlobalLayout";
import LandingPage from "./pages/LandingPage";
import LoginForm from "./pages/Login";
import RegisterForm from "./pages/Register";
import ProfilePage from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import ForgetPass from "./pages/ForgetPass";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import Notification from "./features/notifications/components/Notifications";
import PublicProfilePage from "./pages/PublicProfilePage";
// import VerifyEmailPage from "./pages/VerifyEmail";

export default function App() {
  return (
    <AuthProvider>
      <WebSocketProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<GlobalLayout />}>
              {/* Public Routes */}
              <Route path="/forgot-password" element={<ForgetPass />} />  
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginForm />} />
              <Route path="/register" element={<RegisterForm />} />
              {/* <Route path="/verify-email" element={<VerifyEmailPage />} /> */}

              <Route path="/users/:username"  element={<PublicProfilePage />}/>
              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<ProfilePage />} />

                {/* Shared / Dynamic Routes */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/notifications" element={<Notification />} />
                <Route
                  path="/analytics"
                  element={
                    <div className="p-8 text-white">
                      Analytics Component
                    </div>
                  }
                />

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

                {/* Admin Specific Routes */}
                <Route
                  path="/review"
                  element={
                    <div className="p-8 text-white">
                      Review Queue Component
                    </div>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <div className="p-8 text-white">
                      Manage Users Component
                    </div>
                  }
                />
                <Route
                  path="/admin/policies"
                  element={
                    <div className="p-8 text-white">
                      Loan Policies Component
                    </div>
                  }
                />
                <Route
                  path="/admin/time"
                  element={
                    <div className="p-8 text-white">
                      Demo Clock Component
                    </div>
                  }
                />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </WebSocketProvider>
    </AuthProvider>
  );
}