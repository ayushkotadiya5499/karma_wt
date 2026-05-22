import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { todosApi } from '../services/todosApi';
import { CreateTodoInput } from '../types';
import { toast } from 'sonner';

export function useTodos() {
  const queryClient = useQueryClient();

  const { data: todos = [], isLoading, error } = useQuery({
    queryKey: ['todos'],
    queryFn: todosApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateTodoInput) => todosApi.create(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      const previousTodos = queryClient.getQueryData(['todos']);

      const tempTodo = {
        id: `temp-${Date.now()}`,
        name: input.name,
        priority: input.priority,
        is_completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      queryClient.setQueryData(['todos'], (old: any[]) => [tempTodo, ...old]);
      return { previousTodos };
    },
    onError: (_err, _input, context) => {
      queryClient.setQueryData(['todos'], context?.previousTodos);
      toast.error('Failed to create todo');
    },
    onSuccess: () => {
      toast.success('Todo added');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isCompleted }: { id: string; isCompleted: boolean }) =>
      todosApi.toggleComplete(id, isCompleted),
    onMutate: async ({ id, isCompleted }) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      const previousTodos = queryClient.getQueryData(['todos']);

      queryClient.setQueryData(['todos'], (old: any[]) =>
        old.map((todo) =>
          todo.id === id ? { ...todo, is_completed: isCompleted } : todo
        )
      );
      return { previousTodos };
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['todos'], context?.previousTodos);
      toast.error('Failed to update todo');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => todosApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      const previousTodos = queryClient.getQueryData(['todos']);

      queryClient.setQueryData(['todos'], (old: any[]) =>
        old.filter((todo) => todo.id !== id)
      );
      return { previousTodos };
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(['todos'], context?.previousTodos);
      toast.error('Failed to delete todo');
    },
    onSuccess: () => {
      toast.success('Todo deleted');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  return {
    todos,
    isLoading,
    error,
    createTodo: createMutation.mutate,
    toggleComplete: toggleMutation.mutate,
    deleteTodo: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isToggling: toggleMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}