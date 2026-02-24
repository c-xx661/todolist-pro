import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService } from '@/services/authService';
import { LoginInput, RegisterInput } from '@/types/auth';
import type { User, Session } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  error: string | null;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      session: null,
      isLoading: false,
      error: null,

      login: async (input: LoginInput) => {
        set({ isLoading: true, error: null });
        try {
          const data = await authService.login(input);
          set({
            user: data.user,
            session: data.session,
            isLoading: false,
          });
        } catch (error: unknown) {
          set({
            error: (error as Error).message,
            isLoading: false,
          });
          throw error;
        }
      },

      register: async (input: RegisterInput) => {
        set({ isLoading: true, error: null });
        try {
          const data = await authService.register(input);
          set({
            user: data.user,
            session: data.session,
            isLoading: false,
          });
        } catch (error: unknown) {
          set({
            error: (error as Error).message,
            isLoading: false,
          });
          throw error;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await authService.logout();
          set({
            user: null,
            session: null,
            isLoading: false,
          });
        } catch (error: unknown) {
          set({
            error: (error as Error).message,
            isLoading: false,
          });
          throw error;
        }
      },

      resetPassword: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          await authService.resetPassword(email);
          set({ isLoading: false });
        } catch (error: unknown) {
          set({
            error: (error as Error).message,
            isLoading: false,
          });
          throw error;
        }
      },

      updatePassword: async (newPassword: string) => {
        set({ isLoading: true, error: null });
        try {
          await authService.updatePassword(newPassword);
          set({ isLoading: false });
        } catch (error: unknown) {
          set({
            error: (error as Error).message,
            isLoading: false,
          });
          throw error;
        }
      },

      checkAuth: async () => {
        set({ isLoading: true });
        try {
          const session = await authService.getSession();
          if (session) {
            const user = await authService.getCurrentUser();
            set({ user, session, isLoading: false });
          } else {
            set({ user: null, session: null, isLoading: false });
          }
        } catch {
          set({ user: null, session: null, isLoading: false });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, session: state.session }),
    }
  )
);
