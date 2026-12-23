const AUTH_KEY = 'mediq_auth_user';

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

export function getAuthUser() {
    try {
        const raw = localStorage.getItem(AUTH_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function loginUser({ email, password, desk }) {
    const cleanEmail = email.trim().toLowerCase();
    const matched = DEMO_ACCOUNTS.find(
        (acc) => acc.email === cleanEmail && acc.password === password
    );

    if (!matched) {
        return {
            ok: false,
            error: 'Invalid email or password. Use the demo credentials below.',
        };
    }

    const user = {
        name: matched.role,
        email: matched.email,
        desk: matched.role === 'Clinic Admin' ? 'Admin Panel' : desk || 'Desk 1',
    };

    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return { ok: true, user };
}

export function logoutUser() {
    localStorage.removeItem(AUTH_KEY);
}