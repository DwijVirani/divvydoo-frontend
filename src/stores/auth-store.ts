"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/api/types.gen";

const TOKEN_KEY = "divvydoo_token";

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
}

interface AuthActions {
  login: (token: string, user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setHydrated: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isHydrated: false,

      login: (token: string, user: User) => {
        set({
          token,
          user,
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        });
      },

      setUser: (user: User) => {
        set({ user });
      },

      setHydrated: () => {
        set({ isHydrated: true });
      },
    }),
    {
      name: TOKEN_KEY,
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);

// Selector hooks for convenience
export const useAuth = () => {
  const { token, user, isAuthenticated, isHydrated, login, logout, setUser } =
    useAuthStore();
  return { token, user, isAuthenticated, isHydrated, login, logout, setUser };
};

export const useUser = () => {
  return useAuthStore((state) => state.user);
};

export const useIsAuthenticated = () => {
  return useAuthStore((state) => state.isAuthenticated);
};

// Non-reactive getter for use outside React
export const getToken = () => useAuthStore.getState().token;
export const getUser = () => useAuthStore.getState().user;
