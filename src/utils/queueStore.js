const KEYS = {
    DOCTORS: 'mediq_v2_doctors',
    PATIENTS: 'mediq_v2_patients',
    TOKENS: 'mediq_v2_tokens',
};

export const getTodayDate = () => new Date().toLocaleDateString('en-CA');

export const formatToken = (num) => {
    if (num === null || num === undefined) return '--';
    return `#${String(num).padStart(2, '0')}`;
};

export const timeAgo = (iso) => {
    if (!iso) return 'Just now';
    const diffMins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    return `${Math.floor(diffMins / 60)}h ago`;
};

export function sortWaitingQueue(list) {
    return [...list].sort((a, b) => {
        const prioA = a.is_priority ? 1 : 0;
        const prioB = b.is_priority ? 1 : 0;
        if (prioB !== prioA) return prioB - prioA;
        return a.token_number - b.token_number;
    });
}

export function seedIfEmpty() {
    if (localStorage.getItem(KEYS.DOCTORS)) return;

    const today = getTodayDate();
    const minsAgo = (m) => new Date(Date.now() - m * 60000).toISOString();

    const doctors = [
        { id: 1, name: 'Dr. Ayesha Siddiqui', specialty: 'General Physician', room_number: '1', is_available: true },
        { id: 2, name: 'Dr. Kamran Raza', specialty: 'Pediatrician', room_number: '2', is_available: true },
        { id: 3, name: 'Dr. Sana Tariq', specialty: 'Cardiologist', room_number: '3', is_available: true },
    ];

    const patients = [
        { id: 1, full_name: 'Zainab Bibi', phone: '0300-1112233', age: 28, gender: 'Female' },
        { id: 2, full_name: 'Ayan Khan', phone: '0301-2223344', age: 6, gender: 'Male' },
        { id: 3, full_name: 'Farooq Ahmed', phone: '0321-3334455', age: 62, gender: 'Male' },
        { id: 4, full_name: 'S. Fatima', phone: '0333-4445566', age: 41, gender: 'Female' },
        { id: 5, full_name: 'Bilal Sheikh', phone: '0345-5556677', age: 30, gender: 'Male' },
        { id: 6, full_name: 'Hira Mansoor', phone: '0312-6667788', age: 25, gender: 'Female' },
        { id: 7, full_name: 'Usman Tariq', phone: '0302-7778899', age: 37, gender: 'Male' },
        { id: 8, full_name: 'Amna Noor', phone: '0315-8889900', age: 8, gender: 'Female' },
    ];

    const tokens = [
        { id: 1, doctor_id: 1, patient_id: 5, queue_date: today, token_number: 1, status: 'done', is_priority: false, created_at: minsAgo(60), completed_at: minsAgo(45) },
        { id: 2, doctor_id: 1, patient_id: 6, queue_date: today, token_number: 2, status: 'done', is_priority: false, created_at: minsAgo(50), completed_at: minsAgo(32) },
        { id: 3, doctor_id: 1, patient_id: 7, queue_date: today, token_number: 3, status: 'skipped', is_priority: false, created_at: minsAgo(40), completed_at: null },
        { id: 4, doctor_id: 1, patient_id: 1, queue_date: today, token_number: 4, status: 'with_doctor', is_priority: false, created_at: minsAgo(20), called_at: minsAgo(5) },
        { id: 5, doctor_id: 1, patient_id: 5, queue_date: today, token_number: 5, status: 'waiting', is_priority: false, created_at: minsAgo(15) },
        { id: 6, doctor_id: 1, patient_id: 6, queue_date: today, token_number: 6, status: 'waiting', is_priority: false, created_at: minsAgo(10) },
        { id: 7, doctor_id: 1, patient_id: 7, queue_date: today, token_number: 7, status: 'waiting', is_priority: false, created_at: minsAgo(5) },

        { id: 8, doctor_id: 2, patient_id: 8, queue_date: today, token_number: 6, status: 'done', is_priority: false, created_at: minsAgo(35), completed_at: minsAgo(15) },
        { id: 9, doctor_id: 2, patient_id: 2, queue_date: today, token_number: 7, status: 'with_doctor', is_priority: false, created_at: minsAgo(18), called_at: minsAgo(4) },
        { id: 10, doctor_id: 2, patient_id: 8, queue_date: today, token_number: 8, status: 'waiting', is_priority: false, created_at: minsAgo(12) },
        { id: 11, doctor_id: 2, patient_id: 5, queue_date: today, token_number: 9, status: 'waiting', is_priority: false, created_at: minsAgo(6) },

        { id: 12, doctor_id: 3, patient_id: 4, queue_date: today, token_number: 1, status: 'done', is_priority: false, created_at: minsAgo(30), completed_at: minsAgo(10) },
        { id: 13, doctor_id: 3, patient_id: 3, queue_date: today, token_number: 2, status: 'with_doctor', is_priority: false, created_at: minsAgo(15), called_at: minsAgo(3) },
        { id: 14, doctor_id: 3, patient_id: 6, queue_date: today, token_number: 3, status: 'waiting', is_priority: false, created_at: minsAgo(8) },
        { id: 15, doctor_id: 3, patient_id: 7, queue_date: today, token_number: 4, status: 'waiting', is_priority: false, created_at: minsAgo(2) },
    ];

    localStorage.setItem(KEYS.DOCTORS, JSON.stringify(doctors));
    localStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
    localStorage.setItem(KEYS.TOKENS, JSON.stringify(tokens));
}

export function loadData() {
    seedIfEmpty();
    return {
        doctors: JSON.parse(localStorage.getItem(KEYS.DOCTORS) || '[]'),
        patients: JSON.parse(localStorage.getItem(KEYS.PATIENTS) || '[]'),
        tokens: JSON.parse(localStorage.getItem(KEYS.TOKENS) || '[]'),
    };
}

export function resetDemoData() {
    localStorage.removeItem(KEYS.DOCTORS);
    localStorage.removeItem(KEYS.PATIENTS);
    localStorage.removeItem(KEYS.TOKENS);
    seedIfEmpty();
    return loadData();
}

export function getNextTokenNumber(doctorId) {
    const { tokens } = loadData();
    const today = getTodayDate();
    const todayTokens = tokens.filter(
        (t) => t.doctor_id === Number(doctorId) && t.queue_date === today
    );
    return todayTokens.reduce((max, t) => Math.max(max, t.token_number), 0) + 1;
}

export function findPatientByPhone(phone) {
    const clean = phone.trim().replace(/\s+/g, '');
    if (!clean) return null;
    const { patients } = loadData();
    return patients.find((p) => p.phone.replace(/\s+/g, '') === clean) || null;
}

export function checkInPatient({ doctorId, fullName, phone, age, gender, isPriority }) {
    const { patients, tokens } = loadData();
    const today = getTodayDate();
    const cleanPhone = phone.trim();

    let patient = patients.find((p) => p.phone.trim() === cleanPhone);
    if (!patient) {
        const nextPatientId = patients.reduce((max, p) => Math.max(max, p.id), 0) + 1;
        patient = {
            id: nextPatientId,
            full_name: fullName.trim(),
            phone: cleanPhone,
            age: age ? Number(age) : null,
            gender: gender || 'Male',
        };
        patients.push(patient);
        localStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
    }

    const nextNum = getNextTokenNumber(doctorId);
    const nextId = tokens.reduce((max, t) => Math.max(max, t.id), 0) + 1;

    const newToken = {
        id: nextId,
        doctor_id: Number(doctorId),
        patient_id: patient.id,
        queue_date: today,
        token_number: nextNum,
        status: 'waiting',
        is_priority: Boolean(isPriority),
        created_at: new Date().toISOString(),
    };

    tokens.push(newToken);
    localStorage.setItem(KEYS.TOKENS, JSON.stringify(tokens));

    return { token: newToken, patient };
}

export function callNextPatient(doctorId) {
    const { doctors, tokens } = loadData();
    const today = getTodayDate();
    const doctor = doctors.find((d) => d.id === Number(doctorId));

    let completedCurrent = false;
    const updated = tokens.map((t) => {
        if (t.doctor_id === Number(doctorId) && t.queue_date === today && t.status === 'with_doctor') {
            completedCurrent = true;
            return { ...t, status: 'done', completed_at: new Date().toISOString() };
        }
        return t;
    });

    const waitingList = updated.filter(
        (t) => t.doctor_id === Number(doctorId) && t.queue_date === today && t.status === 'waiting'
    );
    const nextWaiting = sortWaitingQueue(waitingList)[0];

    if (nextWaiting) {
        const finalTokens = updated.map((t) =>
            t.id === nextWaiting.id
                ? { ...t, status: 'with_doctor', called_at: new Date().toISOString() }
                : t
        );
        localStorage.setItem(KEYS.TOKENS, JSON.stringify(finalTokens));
        return `Called Token ${formatToken(nextWaiting.token_number)}${nextWaiting.is_priority ? ' (URGENT)' : ''} for ${doctor?.name}.`;
    }

    localStorage.setItem(KEYS.TOKENS, JSON.stringify(updated));
    return completedCurrent
        ? `Completed active patient for ${doctor?.name}. Queue is empty.`
        : `No waiting patients for ${doctor?.name}.`;
}

export function skipActiveOrNext(doctorId) {
    const { doctors, tokens } = loadData();
    const today = getTodayDate();
    const doctor = doctors.find((d) => d.id === Number(doctorId));

    const target =
        tokens.find((t) => t.doctor_id === Number(doctorId) && t.queue_date === today && t.status === 'with_doctor') ||
        sortWaitingQueue(
            tokens.filter((t) => t.doctor_id === Number(doctorId) && t.queue_date === today && t.status === 'waiting')
        )[0];

    if (!target) return `No active or waiting token to skip for ${doctor?.name}.`;

    const updated = tokens.map((t) =>
        t.id === target.id ? { ...t, status: 'skipped', completed_at: null } : t
    );
    localStorage.setItem(KEYS.TOKENS, JSON.stringify(updated));
    return `Token ${formatToken(target.token_number)} marked as Skipped.`;
}

export function updateTokenStatus(tokenId, newStatus) {
    const { tokens } = loadData();
    const today = getTodayDate();
    const target = tokens.find((t) => t.id === Number(tokenId));
    if (!target) return '';

    const updated = tokens.map((t) => {
        if (
            newStatus === 'with_doctor' &&
            t.doctor_id === target.doctor_id &&
            t.queue_date === today &&
            t.id !== target.id &&
            t.status === 'with_doctor'
        ) {
            return { ...t, status: 'done', completed_at: new Date().toISOString() };
        }
        if (t.id === target.id) {
            return {
                ...t,
                status: newStatus,
                called_at: newStatus === 'with_doctor' ? new Date().toISOString() : t.called_at,
                completed_at: newStatus === 'done' ? new Date().toISOString() : null,
            };
        }
        return t;
    });

    localStorage.setItem(KEYS.TOKENS, JSON.stringify(updated));
    return `Token ${formatToken(target.token_number)} updated to ${newStatus.replace('_', ' ')}.`;
}

export function addDoctor({ name, specialty, room_number }) {
    const { doctors } = loadData();
    const nextId = doctors.reduce((max, d) => Math.max(max, d.id), 0) + 1;
    const newDoc = {
        id: nextId,
        name: name.trim(),
        specialty: specialty.trim(),
        room_number: room_number.trim(),
        is_available: true,
    };
    doctors.push(newDoc);
    localStorage.setItem(KEYS.DOCTORS, JSON.stringify(doctors));
    return newDoc;
}

export function deleteDoctor(doctorId) {
    const { doctors } = loadData();
    const updated = doctors.filter((d) => d.id !== Number(doctorId));
    localStorage.setItem(KEYS.DOCTORS, JSON.stringify(updated));
}

export function toggleDoctorAvailability(doctorId) {
    const { doctors } = loadData();
    const updated = doctors.map((d) =>
        d.id === Number(doctorId) ? { ...d, is_available: !d.is_available } : d
    );
    localStorage.setItem(KEYS.DOCTORS, JSON.stringify(updated));
}

export function getWaitEstimate(tokenId) {
    const { tokens } = loadData();
    const target = tokens.find((t) => t.id === Number(tokenId));
    if (!target || target.status !== 'waiting') return { ahead: 0, minutes: 0 };

    const waitingQueue = sortWaitingQueue(
        tokens.filter(
            (t) =>
                t.doctor_id === target.doctor_id &&
                t.queue_date === target.queue_date &&
                t.status === 'waiting'
        )
    );
    const index = waitingQueue.findIndex((t) => t.id === target.id);
    const hasActive = tokens.some(
        (t) =>
            t.doctor_id === target.doctor_id &&
            t.queue_date === target.queue_date &&
            t.status === 'with_doctor'
    );
    const ahead = (index >= 0 ? index : 0) + (hasActive ? 1 : 0);
    return { ahead, minutes: ahead * 8 };
}

export function exportTodayCsv() {
    const { doctors, patients, tokens } = loadData();
    const today = getTodayDate();
    const todayTokens = tokens
        .filter((t) => t.queue_date === today)
        .sort((a, b) => a.doctor_id - b.doctor_id || a.token_number - b.token_number);

    const headers = ['Token', 'Date', 'Patient Name', 'Phone', 'Age', 'Gender', 'Priority', 'Doctor', 'Room', 'Status'];
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = todayTokens.map((t) => {
        const pat = patients.find((p) => p.id === t.patient_id);
        const doc = doctors.find((d) => d.id === t.doctor_id);
        return [
            formatToken(t.token_number),
            t.queue_date,
            pat?.full_name || '',
            pat?.phone || '',
            pat?.age || '',
            pat?.gender || '',
            t.is_priority ? 'URGENT' : 'Normal',
            doc?.name || '',
            `Room ${doc?.room_number || ''}`,
            t.status.toUpperCase(),
        ]
            .map(escape)
            .join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mediq-queue-report-${today}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}