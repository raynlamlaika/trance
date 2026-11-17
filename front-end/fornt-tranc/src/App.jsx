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
                <Route path="/circles" element={<Circles />}>
                  <Route index element={<Navigate to="create" replace />} />
                  <Route path="create" element={<CreateCircle />} />
                  <Route path="join" element={<JoinCircle />} />
                  <Route path="requests" element={<CircleRequests />} />
                  <Route path="circles" element={<MyCircles />} />
                  <Route path="about" element={ <About />} />
                </Route>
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