export type Priority = 'high' | 'medium' | 'low';

export interface Todo {
  id: string;
  name: string;
  priority: Priority;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTodoInput {
  name: string;
  priority: Priority;
}

export interface UpdateTodoInput {
  name?: string;
  priority?: Priority;
  is_completed?: boolean;
}