import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Monitor, Plus, ShieldCheck, User } from 'lucide-react';
import { DEMO_ACCOUNTS, loginUser, registerUser } from '../utils/auth';

export default function Login() {
    const navigate = useNavigate();
    const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState(DEMO_ACCOUNTS[0].email);
    const [password, setPassword] = useState(DEMO_ACCOUNTS[0].password);
    const [role, setRole] = useState('Receptionist');
    const [desk, setDesk] = useState('Desk 1');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const switchMode = (nextMode) => {
        setMode(nextMode);
        setError('');
        if (nextMode === 'signup') {
            setFullName('');
            setEmail('');
            setPassword('');
        } else {
            setEmail(DEMO_ACCOUNTS[0].email);
            setPassword(DEMO_ACCOUNTS[0].password);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const res =
            mode === 'signin'
                ? loginUser({ email, password, desk })
                : registerUser({ fullName, email, password, role, desk });

        if (!res.ok) {
            setError(res.error);
            return;
        }
        setError('');
        navigate('/dashboard');
    };

    const fillRole = (acc) => {
        setMode('signin');
        setEmail(acc.email);
        setPassword(acc.password);
        setError('');
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0a0914] px-4 py-10 text-slate-100">
            <div className="pointer-events-none fixed inset-0">
                <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-purple-700/20 blur-[150px]" />
                <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-fuchsia-700/15 blur-[150px]" />
            </div>

            <div className="relative z-10 w-full max-w-md">
                <div className="mb-7 flex flex-col items-center text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/50 bg-purple-600/20 text-purple-400 shadow-[0_0_25px_rgba(168,85,247,0.45)]">
                        <Plus className="h-8 w-8 stroke-[3]" />
                    </div>
                    <h1 className="text-2xl font-extrabold tracking-wide text-white">MEDIQ QUEUE</h1>
                    <p className="mt-1 text-xs text-slate-400">Clinic Queue & Token Management Portal</p>
                </div>

                <div className="rounded-2xl border border-purple-500/25 bg-[#151324]/95 p-7 shadow-[0_0_40px_rgba(139,92,246,0.12)] backdrop-blur-md">
                    {/* Sign In / Sign Up Switcher */}
                    <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#0d0b18] p-1">
                        <button
                            type="button"
                            onClick={() => switchMode('signin')}
                            className={`rounded-lg py-2 text-xs font-bold tracking-wider transition ${
                                mode === 'signin'
                                    ? 'bg-gradient-to-r from-violet-600 to-purple-500 text-white shadow'
                                    : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            SIGN IN
                        </button>
                        <button
                            type="button"
                            onClick={() => switchMode('signup')}
                            className={`rounded-lg py-2 text-xs font-bold tracking-wider transition ${
                                mode === 'signup'
                                    ? 'bg-gradient-to-r from-violet-600 to-purple-500 text-white shadow'
                                    : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            SIGN UP
                        </button>
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold tracking-wide text-white">
                                {mode === 'signin' ? 'STAFF SIGN IN' : 'CREATE STAFF ACCOUNT'}
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-400">
                                {mode === 'signin'
                                    ? 'Access Reception Desk & Queue Manager'
                                    : 'Register your own email & password'}
                            </p>
                        </div>
                        <ShieldCheck className="h-5 w-5 text-purple-400" />
                    </div>

                    {error && (
                        <div className="mt-4 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        {mode === 'signup' && (
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-300">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                                    <input
                                        type="text"
                                        required
                                        placeholder="Huzaifa Khan"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full rounded-lg border border-white/10 bg-[#0d0b18] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-300">Staff Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                                <input
                                    type="email"
                                    required
                                    placeholder="huzaifa@gmail.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-lg border border-white/10 bg-[#0d0b18] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                {mode === 'signup' ? 'Password (min 6 characters)' : 'Password'}
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    placeholder="••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full rounded-lg border border-white/10 bg-[#0d0b18] py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        {mode === 'signup' && (
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-300">Staff Role</label>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className="w-full rounded-lg border border-white/10 bg-[#0d0b18] px-3.5 py-2.5 text-sm text-white focus:border-purple-500 focus:outline-none"
                                >
                                    <option value="Receptionist">Receptionist</option>
                                    <option value="Clinic Admin">Clinic Admin</option>
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-300">Active Counter / Desk</label>
                            <select
                                value={desk}
                                onChange={(e) => setDesk(e.target.value)}
                                className="w-full rounded-lg border border-white/10 bg-[#0d0b18] px-3.5 py-2.5 text-sm text-white focus:border-purple-500 focus:outline-none"
                            >
                                <option value="Desk 1">Desk 1 — Main Reception</option>
                                <option value="Desk 2">Desk 2 — OPD Counter</option>
                                <option value="Desk 3">Desk 3 — Emergency Desk</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-purple-500 py-3 text-xs font-bold tracking-wider text-white shadow-[0_0_20px_rgba(139,92,246,0.45)] transition hover:from-violet-500 hover:to-purple-400"
                        >
                            <span>{mode === 'signin' ? 'ENTER PORTAL' : 'CREATE ACCOUNT & ENTER'}</span>
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </form>

                    {mode === 'signin' && (
                        <div className="mt-5 rounded-xl border border-purple-500/20 bg-[#0d0b18] p-3 text-[11px] text-slate-400">
                            <p className="mb-2 font-semibold text-purple-300">Quick Demo Login (Click to Fill):</p>
                            <div className="grid grid-cols-2 gap-2">
                                {DEMO_ACCOUNTS.map((acc) => (
                                    <button
                                        key={acc.email}
                                        type="button"
                                        onClick={() => fillRole(acc)}
                                        className="rounded-lg border border-white/10 bg-[#151324] px-2.5 py-1.5 text-left transition hover:border-purple-500/40"
                                    >
                                        <span className="block font-semibold text-white">{acc.role}</span>
                                        <span className="text-[10px] text-slate-400">Pass: {acc.password}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-5 text-center">
                    <a
                        href="/display"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-xs text-slate-400 transition hover:text-purple-300"
                    >
                        <Monitor className="h-3.5 w-3.5" />
                        Open Public Waiting-Room TV Screen
                    </a>
                </div>
            </div>
        </div>
    );
}