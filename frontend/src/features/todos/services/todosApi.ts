import axios from 'axios';
import { CreateTodoInput, UpdateTodoInput, Todo } from '../types';

const API_BASE = 'http://localhost:1000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export const todosApi = {
  getAll: async (): Promise<Todo[]> => {
    const { data } = await api.get<Todo[]>('/todos');
    return data;
  },

  create: async (input: CreateTodoInput): Promise<Todo> => {
    const { data } = await api.post<Todo>('/todos', input);
    return data;
  },

  update: async (id: string, input: UpdateTodoInput): Promise<Todo> => {
    const { data } = await api.patch<Todo>(`/todos/${id}`, input);
    return data;
  },

  toggleComplete: async (id: string, isCompleted: boolean): Promise<Todo> => {
    const { data } = await api.patch<Todo>(`/todos/${id}`, { is_completed: isCompleted });
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/todos/${id}`);
  },
};