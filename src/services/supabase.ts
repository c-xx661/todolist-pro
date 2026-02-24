import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      todos: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          due_date: string | null;
          priority: 'low' | 'medium' | 'high';
          status: 'pending' | 'completed';
          tags: string[];
          is_recurring: boolean;
          recurrence_pattern: unknown | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          due_date?: string | null;
          priority?: 'low' | 'medium' | 'high';
          status?: 'pending' | 'completed';
          tags?: string[];
          is_recurring?: boolean;
          recurrence_pattern?: unknown | null;
        };
        Update: {
          title?: string;
          description?: string | null;
          due_date?: string | null;
          priority?: 'low' | 'medium' | 'high';
          status?: 'pending' | 'completed';
          tags?: string[];
          is_recurring?: boolean;
          recurrence_pattern?: unknown | null;
        };
      };
    };
  };
};
