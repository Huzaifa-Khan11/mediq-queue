import { useNavigate } from 'react-router-dom';
import {
    BarChart3,
    DoorOpen,
    History,
    LayoutDashboard,
    LogOut,
    Plus,
    Settings,
    Stethoscope,
    Tv,
} from 'lucide-react';
import { getAuthUser, logoutUser } from '../utils/auth';

const navItems = [
    { id: 'dashboard', label: 'DASHBOARD', icon: LayoutDashboard },
    { id: 'walkin', label: 'WALK-IN DESK', icon: DoorOpen },
    { id: 'doctors', label: 'DOCTORS & ROOMS', icon: Stethoscope },
    { id: 'history', label: 'TOKEN HISTORY', icon: History },
    { id: 'tv', label: 'TV DISPLAY', icon: Tv, external: '/display' },
    { id: 'reports', label: 'REPORTS', icon: BarChart3 },
    { id: 'settings', label: 'SETTINGS', icon: Settings },
];

export default function Sidebar({ activeTab, setActiveTab }) {
    const navigate = useNavigate();
    const user = getAuthUser();

    const handleLogout = () => {
        logoutUser();
        navigate('/login');
    };

    return (
        <aside className="flex w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-[#110f1d] p-4">
            <div>
                <div className="mb-7 flex items-center gap-3 px-2 pt-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/50 bg-purple-600/20 text-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.45)]">
                        <Plus className="h-6 w-6 stroke-[3]" />
                    </div>
                    <div>
                        <h1 className="text-base font-extrabold tracking-wide text-white">MEDIQ QUEUE</h1>
                        <p className="text-[11px] text-slate-400">Clinic Queue & Token System</p>
                    </div>
                </div>

                <nav className="space-y-1.5">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;

                        if (item.external) {
                            return (
                                <a
                                    key={item.id}
                                    href={item.external}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold tracking-wider text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
                                >
                                    <Icon className="h-4 w-4" />
                                    <span>{item.label}</span>
                                </a>
                            );
                        }

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setActiveTab(item.id)}
                                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold tracking-wider transition ${
                                    isActive
                                        ? 'border border-purple-500/35 bg-gradient-to-r from-purple-600/25 to-purple-500/5 text-purple-200 shadow-[0_0_15px_rgba(147,51,234,0.18)]'
                                        : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                }`}
                            >
                                <Icon className={`h-4 w-4 ${isActive ? 'text-purple-400' : ''}`} />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-white/10 bg-[#181528] px-3 py-2.5">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-purple-400/40 bg-purple-500/20 text-xs font-bold text-purple-300">
                        {(user?.name || 'R')[0]}
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-white">{user?.name || 'Receptionist'}</p>
                        <p className="text-[11px] text-slate-400">{user?.desk || 'Desk 1'}</p>
                    </div>
                </div>

                {user && (
                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Sign Out"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                    >
                        <LogOut className="h-4 w-4" />
                    </button>
                )}
            </div>
        </aside>
    );
}