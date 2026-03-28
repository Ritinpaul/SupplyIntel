import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "analyst" | "viewer";
  avatarUrl?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, name?: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: async (email: string, _password: string) => {
        // For hackathon: simulate auth. Replace with real API call when backend auth is ready.
        await new Promise((r) => setTimeout(r, 800));
        const name = email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        set({
          user: {
            id: "user_" + Math.random().toString(36).slice(2),
            name,
            email,
            role: "admin",
            avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=8B5CF6&textColor=ffffff`,
          },
          isAuthenticated: true,
        });
      },

      signup: async (name: string, email: string, _password: string) => {
        await new Promise((r) => setTimeout(r, 1000));
        set({
          user: {
            id: "user_" + Math.random().toString(36).slice(2),
            name,
            email,
            role: "admin",
            avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=8B5CF6&textColor=ffffff`,
          },
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
    }),
    {
      name: "supplyintel-auth",
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
