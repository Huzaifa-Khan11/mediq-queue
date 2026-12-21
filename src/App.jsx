import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Display from './pages/Display';
import TokenSlip from './pages/TokenSlip';

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/display" element={<Display />} />
                <Route path="/tokens/:id/slip" element={<TokenSlip />} />
            </Routes>
        </BrowserRouter>
    );
}