export type Priority = 'low' | 'medium' | 'high';

export type Status = 'pending' | 'completed';

export interface RecurrencePattern {
  type: 'daily' | 'weekly' | 'monthly';
  interval: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
}

export interface Todo {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  due_date?: string;
  priority: Priority;
  status: Status;
  tags: string[];
  is_recurring: boolean;
  recurrence_pattern?: RecurrencePattern;
  created_at: string;
  updated_at: string;
}

export interface TodoFilters {
  status?: Status | 'all';
  priority?: Priority;
  tag?: string;
  search?: string;
}

export interface TodoSort {
  field: 'due_date' | 'priority' | 'created_at' | 'title';
  order: 'asc' | 'desc';
}

export interface CreateTodoInput {
  title: string;
  description?: string;
  due_date?: string;
  priority?: Priority;
  tags?: string[];
  is_recurring?: boolean;
  recurrence_pattern?: RecurrencePattern;
}

export interface UpdateTodoInput {
  title?: string;
  description?: string;
  due_date?: string;
  priority?: Priority;
  status?: Status;
  tags?: string[];
  is_recurring?: boolean;
  recurrence_pattern?: RecurrencePattern;
}
