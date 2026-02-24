import { supabase } from './supabase';
import { Todo, TodoFilters, TodoSort, CreateTodoInput, UpdateTodoInput } from '@/types/todo';

export const todoService = {
  async getTodos(filters?: TodoFilters, sort?: TodoSort): Promise<Todo[]> {
    let query = supabase
      .from('todos')
      .select('*');

    if (filters?.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }

    if (filters?.priority) {
      query = query.eq('priority', filters.priority);
    }

    if (filters?.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    if (sort) {
      const priorityOrder = sort.field === 'priority'
        ? `priority ${sort.order === 'asc' ? 'desc' : 'asc'}`
        : undefined;
      
      if (priorityOrder) {
        query = query.order('priority', {
          ascending: sort.order === 'asc' ? false : true,
        });
      } else {
        query = query.order(sort.field, {
          ascending: sort.order === 'asc',
        });
      }
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return data as Todo[];
  },

  async getTodoById(id: string): Promise<Todo> {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      throw error;
    }

    return data as Todo;
  },

  async createTodo(input: CreateTodoInput): Promise<Todo> {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session || !session.user) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('todos')
      .insert({
        ...input,
        user_id: session.user.id,
        status: 'pending',
        priority: input.priority || 'medium',
        tags: input.tags || [],
        is_recurring: input.is_recurring || false,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data as Todo;
  },

  async updateTodo(id: string, input: UpdateTodoInput): Promise<Todo> {
    const { data, error } = await supabase
      .from('todos')
      .update(input)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data as Todo;
  },

  async deleteTodo(id: string): Promise<void> {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }
  },

  async batchDelete(ids: string[]): Promise<void> {
    const { error } = await supabase
      .from('todos')
      .delete()
      .in('id', ids);

    if (error) {
      throw error;
    }
  },

  async toggleStatus(id: string): Promise<Todo> {
    const todo = await this.getTodoById(id);
    const newStatus = todo.status === 'pending' ? 'completed' : 'pending';
    
    return this.updateTodo(id, { status: newStatus });
  },

  subscribeToChanges(callback: (payload: unknown) => void) {
    return supabase
      .channel('todos-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'todos',
      }, (payload) => {
        callback(payload);
      })
      .subscribe();
  },
};
