import { create } from "zustand";
import type { USER_TYPE } from "../types/auth/user.type";

// this case we will use zustand because declaring provider
// -> would cause fatigue due to providers nesting

interface AuthState {
  user: USER_TYPE | null;
  token: string | null;
  isLogin: boolean;
  login: (user: USER_TYPE, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  token: null,
  isLogin: false,

  login: (user, token) =>
    set({
      user,
      token,
      isLogin: true,
    }),

  logout: () =>
    set({
      user: null,
      token: null,
      isLogin: false,
    }),
}));
