import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Display from './pages/Display';
import Login from './pages/Login';
import TokenSlip from './pages/TokenSlip';
import { getAuthUser } from './utils/auth';

// AGAR CLIENT KAHE "LOGIN HATA DO", TOH BAS NEECHE 'true' KO 'false' KAR DENA!
const ENABLE_LOGIN = true;

function ProtectedRoute({ children }) {
    if (!ENABLE_LOGIN) return children;
    return getAuthUser() ? children : <Navigate to="/login" replace />;
}

function LoginGate() {
    if (!ENABLE_LOGIN) return <Navigate to="/dashboard" replace />;
    return getAuthUser() ? <Navigate to="/dashboard" replace /> : <Login />;
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={<Navigate to={ENABLE_LOGIN ? '/login' : '/dashboard'} replace />}
                />
                <Route path="/login" element={<LoginGate />} />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/tokens/:id/slip"
                    element={
                        <ProtectedRoute>
                            <TokenSlip />
                        </ProtectedRoute>
                    }
                />
                <Route path="/display" element={<Display />} />
            </Routes>
        </BrowserRouter>
    );
}