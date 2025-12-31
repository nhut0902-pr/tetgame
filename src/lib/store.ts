import { create } from 'zustand';

interface User {
    id: number;
    username: string;
    displayName: string;
    role: string;
}

interface AuthState {
    user: User | null;
    loading: boolean;
    setUser: (user: User | null) => void;
    setLoading: (loading: boolean) => void;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    loading: true,
    setUser: (user) => set({ user }),
    setLoading: (loading) => set({ loading }),

    logout: async () => {
        try {
            await fetch('/api/auth/me', { method: 'DELETE' });
            set({ user: null });
        } catch (error) {
            console.error('Logout error:', error);
        }
    },

    checkAuth: async () => {
        try {
            set({ loading: true });
            const res = await fetch('/api/auth/me');
            const data = await res.json();
            set({ user: data.user, loading: false });
        } catch {
            set({ user: null, loading: false });
        }
    },
}));
