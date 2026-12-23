const AUTH_KEY = 'mediq_auth_user';
const STAFF_KEY = 'mediq_registered_staff';

export const DEMO_ACCOUNTS = [
    {
        role: 'Receptionist',
        email: 'receptionist@mediq.clinic',
        password: '123456',
    },
    {
        role: 'Clinic Admin',
        email: 'admin@mediq.clinic',
        password: '123456',
    },
];

function getRegisteredStaff() {
    try {
        const raw = localStorage.getItem(STAFF_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function getAuthUser() {
    try {
        const raw = sessionStorage.getItem(AUTH_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function registerUser({ fullName, email, password, role, desk }) {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
        return { ok: false, error: 'Please enter your full name.' };
    }
    if (!cleanEmail) {
        return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
    }

    const staffList = getRegisteredStaff();
    const existsInDemo = DEMO_ACCOUNTS.some((a) => a.email === cleanEmail);
    const existsInStaff = staffList.some((a) => a.email === cleanEmail);

    if (existsInDemo || existsInStaff) {
        return { ok: false, error: 'This email is already registered. Please Sign In instead.' };
    }

    const newStaff = {
        name: cleanName,
        email: cleanEmail,
        password,
        role: role || 'Receptionist',
    };

    staffList.push(newStaff);
    localStorage.setItem(STAFF_KEY, JSON.stringify(staffList));

    const sessionUser = {
        name: cleanName,
        email: cleanEmail,
        desk: role === 'Clinic Admin' ? 'Admin Panel' : desk || 'Desk 1',
    };
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(sessionUser));

    return { ok: true, user: sessionUser };
}

export function loginUser({ email, password, desk }) {
    const cleanEmail = email.trim().toLowerCase();

    const demoMatch = DEMO_ACCOUNTS.find(
        (acc) => acc.email === cleanEmail && acc.password === password
    );
    if (demoMatch) {
        const user = {
            name: demoMatch.role,
            email: demoMatch.email,
            desk: demoMatch.role === 'Clinic Admin' ? 'Admin Panel' : desk || 'Desk 1',
        };
        sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
        return { ok: true, user };
    }

    const staffMatch = getRegisteredStaff().find(
        (acc) => acc.email === cleanEmail && acc.password === password
    );
    if (staffMatch) {
        const user = {
            name: staffMatch.name,
            email: staffMatch.email,
            desk: staffMatch.role === 'Clinic Admin' ? 'Admin Panel' : desk || 'Desk 1',
        };
        sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
        return { ok: true, user };
    }

    return {
        ok: false,
        error: 'Invalid email or password. Use demo credentials or Sign Up for a new account.',
    };
}

export function logoutUser() {
    sessionStorage.removeItem(AUTH_KEY);
}