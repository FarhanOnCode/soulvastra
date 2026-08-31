import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type DemoUser = {
  email: string;
  firstName: string;
  lastName: string;
  role: 'CUSTOMER' | 'ADMIN';
};

interface SessionStore {
  user: DemoUser | null;
  login: (user: DemoUser) => void;
  logout: () => void;
}

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: 'soul-vastra-session' }
  )
);
