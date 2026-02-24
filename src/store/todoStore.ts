import { create } from 'zustand';
import { todoService } from '@/services/todoService';
import { Todo, TodoFilters, TodoSort, CreateTodoInput, UpdateTodoInput } from '@/types/todo';

interface TodoState {
  todos: Todo[];
  filters: TodoFilters;
  sort: TodoSort;
  isLoading: boolean;
  error: string | null;
  selectedIds: string[];
  fetchTodos: () => Promise<void>;
  addTodo: (input: CreateTodoInput) => Promise<void>;
  updateTodo: (id: string, input: UpdateTodoInput) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  batchDelete: () => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  setFilters: (filters: Partial<TodoFilters>) => void;
  setSort: (sort: TodoSort) => void;
  toggleSelected: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  clearError: () => void;
}

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  filters: { status: 'all' },
  sort: { field: 'created_at', order: 'desc' },
  isLoading: false,
  error: null,
  selectedIds: [],

  fetchTodos: async () => {
    set({ isLoading: true, error: null });
    try {
      const { filters, sort } = get();
      const todos = await todoService.getTodos(filters, sort);
      set({ todos, isLoading: false });
    } catch (error: unknown) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  addTodo: async (input: CreateTodoInput) => {
    set({ isLoading: true, error: null });
    try {
      await todoService.createTodo(input);
      await get().fetchTodos();
    } catch (error: unknown) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateTodo: async (id: string, input: UpdateTodoInput) => {
    set({ isLoading: true, error: null });
    try {
      await todoService.updateTodo(id, input);
      await get().fetchTodos();
    } catch (error: unknown) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteTodo: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await todoService.deleteTodo(id);
      await get().fetchTodos();
    } catch (error: unknown) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  batchDelete: async () => {
    const { selectedIds } = get();
    if (selectedIds.length === 0) return;
    
    set({ isLoading: true, error: null });
    try {
      await todoService.batchDelete(selectedIds);
      set({ selectedIds: [] });
      await get().fetchTodos();
    } catch (error: unknown) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  toggleTodo: async (id: string) => {
    try {
      await todoService.toggleStatus(id);
      await get().fetchTodos();
    } catch (error: unknown) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  setFilters: (filters: Partial<TodoFilters>) => {
    set((state) => ({ filters: { ...state.filters, ...filters } }));
  },

  setSort: (sort: TodoSort) => {
    set({ sort });
  },

  toggleSelected: (id: string) => {
    set((state) => ({
      selectedIds: state.selectedIds.includes(id)
        ? state.selectedIds.filter((i) => i !== id)
        : [...state.selectedIds, id],
    }));
  },

  selectAll: () => {
    set((state) => ({
      selectedIds: state.todos.map((todo) => todo.id),
    }));
  },

  clearSelection: () => {
    set({ selectedIds: [] });
  },

  clearError: () => set({ error: null }),
}));
