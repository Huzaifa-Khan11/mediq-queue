import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    CheckCircle2,
    Clock,
    Monitor,
    Printer,
    RotateCcw,
    Search,
    Target,
    TrendingUp,
    Users,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import {
    callNextPatient,
    checkInPatient,
    findPatientByPhone,
    formatToken,
    getNextTokenNumber,
    getTodayDate,
    loadData,
    resetDemoData,
    skipActiveOrNext,
    timeAgo,
    toggleDoctorAvailability,
    updateTokenStatus,
} from '../utils/queueStore';

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [store, setStore] = useState(() => loadData());
    const [flash, setFlash] = useState('');
    const [historySearch, setHistorySearch] = useState('');

    const [form, setForm] = useState({
        phone: '',
        fullName: '',
        age: '',
        gender: 'Male',
        doctorId: store.doctors[0]?.id ?? 1,
    });
    const [errors, setErrors] = useState({});

    const today = getTodayDate();
    const formattedToday = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });

    const refresh = () => setStore(loadData());

    const todayTokens = store.tokens
        .filter((t) => t.queue_date === today)
        .sort((a, b) => a.token_number - b.token_number);

    const stats = {
        waiting: todayTokens.filter((t) => t.status === 'waiting').length,
        with_doctor: todayTokens.filter((t) => t.status === 'with_doctor').length,
        done: todayTokens.filter((t) => t.status === 'done').length,
        skipped: todayTokens.filter((t) => t.status === 'skipped').length,
    };

    const recentDoneTokens = store.tokens
        .filter((t) => t.queue_date === today && t.status === 'done')
        .sort((a, b) => new Date(b.completed_at || b.created_at) - new Date(a.completed_at || a.created_at))
        .slice(0, 6);

    const selectedDoctor = store.doctors.find((d) => d.id === Number(form.doctorId));
    const nextTokenForSelected = getNextTokenNumber(form.doctorId);

    const handlePhoneChange = (value) => {
        const existing = findPatientByPhone(value);
        if (existing) {
            setForm((prev) => ({
                ...prev,
                phone: value,
                fullName: existing.full_name,
                age: existing.age ? String(existing.age) : prev.age,
                gender: existing.gender || prev.gender,
            }));
        } else {
            setForm((prev) => ({ ...prev, phone: value }));
        }
    };

    const handleIssueToken = (e) => {
        e.preventDefault();
        const nextErr = {};
        if (!form.phone.trim()) nextErr.phone = 'Phone required';
        if (!form.fullName.trim()) nextErr.fullName = 'Name required';

        if (Object.keys(nextErr).length > 0) {
            setErrors(nextErr);
            return;
        }

        setErrors({});
        const { token, patient } = checkInPatient(form);
        refresh();
        setFlash(`Token ${formatToken(token.token_number)} issued for ${patient.full_name}.`);
        setForm((prev) => ({ ...prev, phone: '', fullName: '', age: '' }));
    };

    const handleCallNext = (doctorId) => {
        const msg = callNextPatient(doctorId);
        refresh();
        setFlash(msg);
    };

    const handleSkip = (doctorId) => {
        const msg = skipActiveOrNext(doctorId);
        refresh();
        setFlash(msg);
    };

    const findPatient = (id) => store.patients.find((p) => p.id === id);
    const findDoctor = (id) => store.doctors.find((d) => d.id === id);

    return (
        <div className="flex min-h-screen bg-[#0a0914] text-slate-100">
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute left-72 top-10 h-80 w-80 rounded-full bg-purple-700/15 blur-[130px]" />
                <div className="absolute bottom-0 right-10 h-80 w-80 rounded-full bg-fuchsia-700/10 blur-[130px]" />
            </div>

            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            <div className="relative z-10 flex-1 overflow-y-auto px-7 py-6">
                <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-extrabold tracking-wide text-white">
                            DESK & QUEUE MANAGER
                        </h2>
                        <p className="text-xs text-slate-400">Today, {formattedToday}</p>
                    </div>

                    <a
                        href="/display"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#191628] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-purple-400/50 hover:bg-[#221e36]"
                    >
                        <Monitor className="h-4 w-4 text-purple-300" />
                        Live TV View
                    </a>
                </header>

                {flash && (
                    <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-200">
                        <span>{flash}</span>
                        <button type="button" onClick={() => setFlash('')} className="text-emerald-300 hover:underline">
                            Close
                        </button>
                    </div>
                )}

                {(activeTab === 'dashboard' || activeTab === 'walkin') && (
                    <>
                        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <div className="flex items-center gap-3.5 rounded-xl border border-purple-500/35 bg-gradient-to-r from-purple-950/50 to-[#151225] px-4 py-3.5 shadow-[0_0_20px_rgba(147,51,234,0.12)]">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/20 text-purple-400">
                                    <Clock className="h-4 w-4" />
                                </div>
                                <div className="text-sm font-semibold text-slate-200">
                                    Waiting: <span className="ml-1 text-base font-bold text-purple-400">{stats.waiting}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3.5 rounded-xl border border-fuchsia-500/35 bg-gradient-to-r from-fuchsia-950/40 to-[#151225] px-4 py-3.5 shadow-[0_0_20px_rgba(217,70,239,0.10)]">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-fuchsia-500/20 text-fuchsia-400">
                                    <Users className="h-4 w-4" />
                                </div>
                                <div className="text-sm font-semibold text-slate-200">
                                    With Doctor: <span className="ml-1 text-base font-bold text-fuchsia-400">{stats.with_doctor}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3.5 rounded-xl border border-emerald-500/35 bg-gradient-to-r from-emerald-950/40 to-[#151225] px-4 py-3.5 shadow-[0_0_20px_rgba(16,185,129,0.10)]">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                                    <CheckCircle2 className="h-4 w-4" />
                                </div>
                                <div className="text-sm font-semibold text-slate-200">
                                    Done Today: <span className="ml-1 text-base font-bold text-emerald-400">{stats.done}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3.5 rounded-xl border border-amber-500/35 bg-gradient-to-r from-amber-950/40 to-[#151225] px-4 py-3.5 shadow-[0_0_20px_rgba(245,158,11,0.10)]">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
                                    <TrendingUp className="h-4 w-4" />
                                </div>
                                <div className="text-sm font-semibold text-slate-200">
                                    Skipped: <span className="ml-1 text-base font-bold text-amber-400">{stats.skipped}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <div className="rounded-2xl border border-purple-500/25 bg-[#151324] p-5 shadow-[0_0_30px_rgba(139,92,246,0.08)]">
                                    <h3 className="text-sm font-bold tracking-wide text-white">WALK-IN CHECK-IN</h3>
                                    <p className="mt-0.5 text-xs text-slate-400">Register patient & issue token</p>

                                    <form onSubmit={handleIssueToken} className="mt-5 space-y-4">
                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                                Phone Number
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="0300-1234567"
                                                value={form.phone}
                                                onChange={(e) => handlePhoneChange(e.target.value)}
                                                className="w-full rounded-lg border border-white/10 bg-[#0d0b18] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                                            />
                                            {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                                Full Name
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="Muhammad Ali"
                                                value={form.fullName}
                                                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                                className="w-full rounded-lg border border-white/10 bg-[#0d0b18] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                                            />
                                            {errors.fullName && <p className="mt-1 text-xs text-rose-400">{errors.fullName}</p>}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                                Age / Gender
                                            </label>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="130"
                                                    placeholder="34"
                                                    value={form.age}
                                                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                                                    className="w-24 rounded-lg border border-white/10 bg-[#0d0b18] px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                                                />
                                                <span className="text-slate-500">/</span>
                                                <select
                                                    value={form.gender}
                                                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                                                    className="flex-1 rounded-lg border border-white/10 bg-[#0d0b18] px-3 py-2.5 text-sm text-white focus:border-purple-500 focus:outline-none"
                                                >
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium text-slate-300">
                                                Select Doctor
                                            </label>
                                            <select
                                                value={form.doctorId}
                                                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                                                className="w-full rounded-lg border border-white/10 bg-[#0d0b18] px-3 py-2.5 text-sm text-white focus:border-purple-500 focus:outline-none"
                                            >
                                                {store.doctors.map((doc) => (
                                                    <option key={doc.id} value={doc.id}>
                                                        {doc.name} (Room {doc.room_number} - {doc.specialty})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <button
                                            type="submit"
                                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-purple-500 py-3 text-xs font-bold tracking-wider text-white shadow-[0_0_20px_rgba(139,92,246,0.45)] transition hover:from-violet-500 hover:to-purple-400"
                                        >
                                            <Target className="h-4 w-4" />
                                            ISSUE TOKEN
                                        </button>

                                        <p className="text-center text-[11px] text-slate-400">
                                            Next available token for {selectedDoctor?.name?.split(' ').slice(0, 2).join(' ')} will be{' '}
                                            <span className="font-semibold text-purple-300">
                                                {formatToken(nextTokenForSelected)}
                                            </span>
                                        </p>
                                    </form>
                                </div>
                            </div>

                            <div className="space-y-6 lg:col-span-8">
                                <div>
                                    <h3 className="mb-3 text-sm font-semibold text-slate-200">
                                        Doctor Queue Control
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                        {store.doctors.map((doctor) => {
                                            const docTokens = todayTokens.filter((t) => t.doctor_id === doctor.id);
                                            const activeToken = docTokens.find((t) => t.status === 'with_doctor');
                                            const activePatient = activeToken ? findPatient(activeToken.patient_id) : null;
                                            const waitingTokens = docTokens.filter((t) => t.status === 'waiting');
                                            const slipTarget = activeToken || waitingTokens[0];

                                            return (
                                                <div
                                                    key={doctor.id}
                                                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#151324] p-4 shadow-xl"
                                                >
                                                    <div>
                                                        <h4 className="text-sm font-bold text-white">{doctor.name}</h4>
                                                        <p className="text-[11px] text-slate-400">
                                                            Room {doctor.room_number} ({doctor.specialty})
                                                        </p>

                                                        <div className="mt-4 flex items-center gap-2.5">
                                                            <div className="rounded-lg border border-purple-500/40 bg-purple-600/25 px-3 py-1.5 text-xl font-extrabold text-white">
                                                                {activeToken ? formatToken(activeToken.token_number) : '--'}
                                                            </div>
                                                            <span
                                                                className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-wider ${
                                                                    activeToken
                                                                        ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-[0_0_12px_rgba(217,70,239,0.5)]'
                                                                        : 'border border-white/10 bg-white/5 text-slate-400'
                                                                }`}
                                                            >
                                                                {activeToken ? 'WITH DOCTOR' : 'READY'}
                                                            </span>
                                                        </div>

                                                        <div className="mt-4">
                                                            <p className="text-[11px] text-slate-400">Patient:</p>
                                                            <p className="text-xs font-medium text-white">
                                                                {activePatient
                                                                    ? `${activePatient.full_name}${activePatient.age ? ` (Age ${activePatient.age})` : ''}`
                                                                    : 'No active patient'}
                                                            </p>
                                                        </div>

                                                        <div className="mt-3">
                                                            <p className="mb-1.5 text-[11px] text-slate-400">Waiting line:</p>
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {waitingTokens.length > 0 ? (
                                                                    waitingTokens.slice(0, 4).map((wt) => (
                                                                        <span
                                                                            key={wt.id}
                                                                            className="rounded-full border border-white/10 bg-[#0d0b18] px-2.5 py-0.5 text-[11px] font-medium text-slate-300"
                                                                        >
                                                                            {formatToken(wt.token_number)}
                                                                        </span>
                                                                    ))
                                                                ) : (
                                                                    <span className="text-[11px] text-slate-500">Empty</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="mt-5 space-y-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCallNext(doctor.id)}
                                                            className="w-full rounded-lg bg-gradient-to-r from-violet-600 to-purple-500 py-2 text-xs font-bold tracking-wider text-white shadow-md shadow-purple-600/25 transition hover:from-violet-500 hover:to-purple-400"
                                                        >
                                                            CALL NEXT
                                                        </button>

                                                        <div className="grid grid-cols-2 gap-2">
                                                            {slipTarget ? (
                                                                <Link
                                                                    to={`/tokens/${slipTarget.id}/slip`}
                                                                    className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#1c1930] py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
                                                                >
                                                                    <Printer className="h-3 w-3" />
                                                                    PRINT SLIP
                                                                </Link>
                                                            ) : (
                                                                <span className="flex items-center justify-center gap-1.5 rounded-lg border border-white/5 bg-[#1c1930]/40 py-1.5 text-[11px] font-semibold text-slate-500">
                                                                    <Printer className="h-3 w-3" />
                                                                    PRINT SLIP
                                                                </span>
                                                            )}

                                                            <button
                                                                type="button"
                                                                onClick={() => handleSkip(doctor.id)}
                                                                className="rounded-lg border border-white/10 bg-[#1c1930] py-1.5 text-[11px] font-semibold text-slate-200 hover:border-rose-500/40 hover:text-rose-300"
                                                            >
                                                                SKIP
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-[#151324] p-5">
                                    <h3 className="mb-3 text-sm font-semibold text-slate-200">Recent Tokens</h3>

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead>
                                                <tr className="border-b border-white/10 text-slate-400">
                                                    <th className="pb-2.5 font-medium">Token</th>
                                                    <th className="pb-2.5 font-medium">Patient</th>
                                                    <th className="pb-2.5 font-medium">Completed with</th>
                                                    <th className="pb-2.5 text-right font-medium">Done</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {recentDoneTokens.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="4" className="py-4 text-center text-slate-500">
                                                            No completed tokens yet today.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    recentDoneTokens.map((token) => {
                                                        const pat = findPatient(token.patient_id);
                                                        const doc = findDoctor(token.doctor_id);
                                                        return (
                                                            <tr key={token.id} className="text-slate-300">
                                                                <td className="py-2.5 font-semibold text-slate-200">
                                                                    {formatToken(token.token_number)}
                                                                </td>
                                                                <td className="py-2.5">{pat?.full_name}</td>
                                                                <td className="py-2.5">
                                                                    <span className="inline-flex items-center gap-2">
                                                                        <ArrowRight className="h-3 w-3 text-slate-500" />
                                                                        {doc?.name}
                                                                    </span>
                                                                </td>
                                                                <td className="py-2.5 text-right text-slate-400">
                                                                    Done {timeAgo(token.completed_at)}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'doctors' && (
                    <div className="rounded-2xl border border-white/10 bg-[#151324] p-6">
                        <h3 className="text-base font-bold text-white">Doctors & Consultation Rooms</h3>
                        <p className="mt-1 text-xs text-slate-400">Toggle doctor availability on TV Display.</p>

                        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                            {store.doctors.map((doc) => (
                                <div key={doc.id} className="rounded-xl border border-white/10 bg-[#0d0b18] p-5">
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-lg bg-purple-500/20 px-2.5 py-1 text-xs font-bold text-purple-300">
                                            Room {doc.room_number}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                toggleDoctorAvailability(doc.id);
                                                refresh();
                                            }}
                                            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                                                doc.is_available
                                                    ? 'bg-emerald-500/20 text-emerald-300'
                                                    : 'bg-rose-500/20 text-rose-300'
                                            }`}
                                        >
                                            {doc.is_available ? 'Available' : 'Unavailable'}
                                        </button>
                                    </div>
                                    <h4 className="mt-3 text-base font-bold text-white">{doc.name}</h4>
                                    <p className="text-xs text-slate-400">{doc.specialty}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'history' && (
                    <div className="rounded-2xl border border-white/10 bg-[#151324] p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-base font-bold text-white">Today&apos;s Token History</h3>
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search patient or phone..."
                                    value={historySearch}
                                    onChange={(e) => setHistorySearch(e.target.value)}
                                    className="rounded-lg border border-white/10 bg-[#0d0b18] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-white/10 text-slate-400">
                                        <th className="pb-3">Token</th>
                                        <th className="pb-3">Patient</th>
                                        <th className="pb-3">Phone</th>
                                        <th className="pb-3">Doctor</th>
                                        <th className="pb-3">Status</th>
                                        <th className="pb-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {todayTokens
                                        .filter((t) => {
                                            const p = findPatient(t.patient_id);
                                            const q = historySearch.toLowerCase();
                                            return (
                                                !q ||
                                                p?.full_name.toLowerCase().includes(q) ||
                                                p?.phone.includes(q)
                                            );
                                        })
                                        .map((t) => {
                                            const p = findPatient(t.patient_id);
                                            const d = findDoctor(t.doctor_id);
                                            return (
                                                <tr key={t.id}>
                                                    <td className="py-3 font-bold text-purple-300">{formatToken(t.token_number)}</td>
                                                    <td className="py-3 text-white">{p?.full_name}</td>
                                                    <td className="py-3 text-slate-400">{p?.phone}</td>
                                                    <td className="py-3 text-slate-300">{d?.name}</td>
                                                    <td className="py-3 capitalize text-slate-200">{t.status.replace('_', ' ')}</td>
                                                    <td className="space-x-2 py-3 text-right">
                                                        {t.status === 'skipped' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setFlash(updateTokenStatus(t.id, 'waiting'));
                                                                    refresh();
                                                                }}
                                                                className="rounded bg-amber-500/20 px-2.5 py-1 text-[11px] text-amber-300"
                                                            >
                                                                Re-Queue
                                                            </button>
                                                        )}
                                                        <Link
                                                            to={`/tokens/${t.id}/slip`}
                                                            className="rounded bg-purple-500/20 px-2.5 py-1 text-[11px] text-purple-200"
                                                        >
                                                            Print Slip
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="rounded-2xl border border-white/10 bg-[#151324] p-6">
                        <h3 className="text-base font-bold text-white">Daily Doctor Performance Summary</h3>
                        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                            {store.doctors.map((doc) => {
                                const docToks = todayTokens.filter((t) => t.doctor_id === doc.id);
                                return (
                                    <div key={doc.id} className="rounded-xl border border-white/10 bg-[#0d0b18] p-5">
                                        <h4 className="font-bold text-white">{doc.name}</h4>
                                        <p className="text-xs text-slate-400">Room {doc.room_number}</p>
                                        <div className="mt-4 space-y-2 text-xs">
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">Total Tokens:</span>
                                                <span className="font-bold text-white">{docToks.length}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">Completed:</span>
                                                <span className="font-bold text-emerald-400">
                                                    {docToks.filter((t) => t.status === 'done').length}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">Waiting:</span>
                                                <span className="font-bold text-purple-400">
                                                    {docToks.filter((t) => t.status === 'waiting').length}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className="rounded-2xl border border-white/10 bg-[#151324] p-6">
                        <h3 className="text-base font-bold text-white">System Settings</h3>
                        <p className="mt-1 text-xs text-slate-400">
                            Reset all queues back to initial demo data for testing.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setStore(resetDemoData());
                                setFlash('Demo clinic data has been reset!');
                                setActiveTab('dashboard');
                            }}
                            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-purple-500/40 bg-purple-600/20 px-4 py-2.5 text-xs font-semibold text-purple-200 hover:bg-purple-600/30"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Reset Demo Data
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}