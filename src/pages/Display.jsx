import { useEffect, useRef, useState } from 'react';
import { Plus, Volume2, VolumeX } from 'lucide-react';
import { formatToken, getTodayDate, loadData, sortWaitingQueue } from '../utils/queueStore';

function getBoardData() {
    const { doctors, tokens } = loadData();
    const today = getTodayDate();

    return doctors
        .filter((d) => d.is_available)
        .map((doctor) => {
            const docTokens = tokens
                .filter((t) => t.doctor_id === doctor.id && t.queue_date === today)
                .sort((a, b) => a.token_number - b.token_number);

            const active = docTokens.find((t) => t.status === 'with_doctor');
            const nextThree = sortWaitingQueue(docTokens.filter((t) => t.status === 'waiting'))
                .slice(0, 3)
                .map((t) => ({
                    label: formatToken(t.token_number),
                    is_priority: Boolean(t.is_priority),
                }));

            return {
                id: doctor.id,
                name: doctor.name,
                specialty: doctor.specialty,
                room_number: doctor.room_number,
                current_token: active ? formatToken(active.token_number) : null,
                current_num: active ? active.token_number : null,
                next_tokens: nextThree,
            };
        });
}

function playAnnouncement(tokenNum, roomNumber, doctorName) {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
            const ctx = new AudioCtx();
            const now = ctx.currentTime;
            [523.25, 659.25].forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + i * 0.18);
                gain.gain.setValueAtTime(0.18, now + i * 0.18);
                gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.4);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + i * 0.18);
                osc.stop(now + i * 0.18 + 0.4);
            });
        }

        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const msg = new SpeechSynthesisUtterance(
                `Token number ${tokenNum}, please proceed to Room ${roomNumber}, ${doctorName}`
            );
            msg.rate = 0.95;
            setTimeout(() => window.speechSynthesis.speak(msg), 450);
        }
    } catch {
        // Ignore browser audio restriction errors
    }
}

export default function Display() {
    const [doctors, setDoctors] = useState(() => getBoardData());
    const [soundOn, setSoundOn] = useState(false);
    const [clock, setClock] = useState(() =>
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
    const prevActiveRef = useRef({});

    useEffect(() => {
        doctors.forEach((d) => {
            if (prevActiveRef.current[d.id] === undefined) {
                prevActiveRef.current[d.id] = d.current_num;
            }
        });
    }, [doctors]);

    useEffect(() => {
        const update = () => {
            const fresh = getBoardData();
            if (soundOn) {
                fresh.forEach((d) => {
                    const prev = prevActiveRef.current[d.id];
                    if (d.current_num && prev !== d.current_num) {
                        playAnnouncement(d.current_num, d.room_number, d.name);
                    }
                    prevActiveRef.current[d.id] = d.current_num;
                });
            } else {
                fresh.forEach((d) => {
                    prevActiveRef.current[d.id] = d.current_num;
                });
            }
            setDoctors(fresh);
        };

        const refreshInterval = setInterval(update, 5000);
        window.addEventListener('storage', update);

        const clockInterval = setInterval(() => {
            setClock(
                new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                })
            );
        }, 1000);

        return () => {
            clearInterval(refreshInterval);
            clearInterval(clockInterval);
            window.removeEventListener('storage', update);
        };
    }, [soundOn]);

    const toggleSound = () => {
        const next = !soundOn;
        setSoundOn(next);
        if (next && 'speechSynthesis' in window) {
            const msg = new SpeechSynthesisUtterance('Audio token announcements enabled.');
            window.speechSynthesis.speak(msg);
        }
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#080710] text-white">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#110f1d] px-10 py-6">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-purple-400/50 bg-purple-600/20 text-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.45)]">
                        <Plus className="h-7 w-7 stroke-[3]" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-extrabold tracking-wide">
                            MEDIQ QUEUE — LIVE TV DISPLAY
                        </h1>
                        <p className="text-sm text-slate-400">
                            Please proceed to the consultation room when your token is called
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        type="button"
                        onClick={toggleSound}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                            soundOn
                                ? 'border-purple-400/50 bg-purple-600/25 text-purple-200'
                                : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                    >
                        {soundOn ? <Volume2 className="h-4 w-4 text-purple-300" /> : <VolumeX className="h-4 w-4" />}
                        {soundOn ? 'Voice Alerts: ON' : 'Enable Voice Alerts'}
                    </button>

                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-300">
                        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400" />
                        Live
                    </span>
                    <div className="font-mono text-2xl font-bold text-purple-200">{clock}</div>
                </div>
            </header>

            <main className="grid flex-1 grid-cols-1 gap-8 p-10 md:grid-cols-3">
                {doctors.map((doctor) => (
                    <div
                        key={doctor.id}
                        className="flex flex-col justify-between rounded-3xl border border-purple-500/25 bg-[#151324] p-8 shadow-2xl"
                    >
                        <div className="flex items-start justify-between border-b border-white/10 pb-5">
                            <div>
                                <h2 className="text-2xl font-bold text-white">{doctor.name}</h2>
                                <p className="mt-1 text-sm text-slate-400">{doctor.specialty}</p>
                            </div>
                            <div className="rounded-xl border border-purple-400/30 bg-purple-600/20 px-4 py-2 text-center">
                                <span className="block text-[10px] font-semibold uppercase tracking-widest text-purple-200">
                                    Room
                                </span>
                                <span className="text-2xl font-black text-white">{doctor.room_number}</span>
                            </div>
                        </div>

                        <div className="my-8 rounded-2xl border border-fuchsia-500/30 bg-gradient-to-b from-fuchsia-600/20 to-purple-900/15 py-10 text-center">
                            <p className="text-xs font-bold uppercase tracking-[0.25em] text-fuchsia-300">
                                With Doctor
                            </p>
                            <div className="mt-3 text-7xl font-black text-white drop-shadow-[0_0_25px_rgba(217,70,239,0.45)]">
                                {doctor.current_token ?? '--'}
                            </div>
                        </div>

                        <div>
                            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
                                Waiting Line
                            </p>
                            <div className="grid grid-cols-3 gap-3">
                                {[0, 1, 2].map((i) => {
                                    const item = doctor.next_tokens[i];
                                    return (
                                        <div
                                            key={i}
                                            className={`rounded-xl border py-3 text-center text-xl font-bold ${
                                                item
                                                    ? item.is_priority
                                                        ? 'border-rose-500/50 bg-rose-500/20 text-rose-200'
                                                        : 'border-purple-500/30 bg-[#0d0b18] text-purple-200'
                                                    : 'border-white/5 bg-[#0d0b18]/40 text-slate-600'
                                            }`}
                                        >
                                            {item ? `${item.label}${item.is_priority ? '!' : ''}` : '—'}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                ))}
            </main>
        </div>
    );
}