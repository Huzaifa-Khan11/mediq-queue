import { Link, useParams } from 'react-router-dom';
import { formatToken, getWaitEstimate, loadData } from '../utils/queueStore';

export default function TokenSlip() {
    const { id } = useParams();
    const { doctors, patients, tokens } = loadData();

    const token = tokens.find((t) => t.id === Number(id));
    const doctor = token ? doctors.find((d) => d.id === token.doctor_id) : null;
    const patient = token ? patients.find((p) => p.id === token.patient_id) : null;

    if (!token || !doctor || !patient) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0914] text-white">
                <p>Token slip not found.</p>
                <Link to="/dashboard" className="mt-4 rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    const issuedTime = new Date(token.created_at).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    });
    const waitInfo = getWaitEstimate(token.id);
    const slipCode = `MQ-${token.queue_date.replaceAll('-', '')}-${String(token.token_number).padStart(2, '0')}`;

    return (
        <>
            <style>{`
                @media print {
                    @page { size: 80mm auto; margin: 4mm; }
                    body { background: #ffffff !important; margin: 0 !important; }
                    .no-print { display: none !important; }
                    .receipt-sheet {
                        width: 72mm !important;
                        box-shadow: none !important;
                        border: none !important;
                        margin: 0 auto !important;
                        padding: 4mm 2mm !important;
                    }
                }
            `}</style>

            <div className="min-h-screen bg-[#0a0914] px-4 py-10 text-slate-900">
                <div className="no-print mx-auto mb-6 flex max-w-xs items-center justify-between gap-3">
                    <Link
                        to="/dashboard"
                        className="rounded-lg border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/20"
                    >
                        ← Back to Desk
                    </Link>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="rounded-lg bg-gradient-to-r from-violet-600 to-purple-500 px-5 py-2 text-xs font-bold text-white shadow-lg"
                    >
                        Print 80mm Slip
                    </button>
                </div>

                <div className="receipt-sheet mx-auto w-[302px] rounded-xl bg-white p-6 text-center font-mono shadow-2xl">
                    <div className="border-b-2 border-dashed border-slate-300 pb-3">
                        <h1 className="text-lg font-extrabold tracking-wider text-slate-900">
                            MEDIQ QUEUE CLINIC
                        </h1>
                        <p className="text-xs text-slate-600">Walk-In Patient Token Slip</p>
                    </div>

                    <div className="my-4">
                        {token.is_priority && (
                            <span className="mb-2 inline-block rounded bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-white">
                                ★ PRIORITY / URGENT ★
                            </span>
                        )}
                        <p className="text-xs uppercase tracking-widest text-slate-500">Token Number</p>
                        <div className="my-1 text-6xl font-black text-slate-900">
                            {formatToken(token.token_number)}
                        </div>
                    </div>

                    <div className="space-y-1.5 border-y-2 border-dashed border-slate-300 py-3 text-left text-xs">
                        <div className="flex justify-between">
                            <span className="text-slate-500">Doctor:</span>
                            <span className="font-bold text-slate-900">{doctor.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Room:</span>
                            <span className="font-bold text-slate-900">Room {doctor.room_number}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Patient:</span>
                            <span className="font-semibold text-slate-900">{patient.full_name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Date:</span>
                            <span>{token.queue_date}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Time:</span>
                            <span>{issuedTime}</span>
                        </div>
                    </div>

                    {token.status === 'waiting' && (
                        <div className="mt-3 rounded border border-slate-300 bg-slate-100 p-2 text-xs">
                            <p className="font-bold text-slate-800">
                                Patients Ahead: {waitInfo.ahead}
                            </p>
                            <p className="text-[11px] text-slate-600">
                                Est. Wait Time: ~{waitInfo.minutes === 0 ? 'Next in line' : `${waitInfo.minutes} mins`}
                            </p>
                        </div>
                    )}

                    <p className="mt-3 text-[11px] font-bold tracking-widest text-slate-700">{slipCode}</p>
                    <p className="mt-2 text-[10px] text-slate-500">
                        Please wait in the lounge and listen for your token announcement on TV.
                    </p>
                </div>
            </div>
        </>
    );
}