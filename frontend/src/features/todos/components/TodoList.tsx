import { AnimatePresence } from 'framer-motion';
import { ClipboardList } from 'lucide-react';
import { Todo } from '../types';
import { TodoCard } from './TodoCard';
import { Skeleton } from '@/components/ui/skeleton';

interface TodoListProps {
  todos: Todo[];
  isLoading: boolean;
  onToggle: (id: string, isCompleted: boolean) => void;
  onDelete: (id: string) => void;
  isToggling: boolean;
  isDeleting: boolean;
}

export function TodoList({ todos, isLoading, onToggle, onDelete, isToggling, isDeleting }: TodoListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-16 bg-[#161B22]" />
        ))}
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-[#161B22] flex items-center justify-center mb-4">
          <ClipboardList className="w-8 h-8 text-[#4A5568]" />
        </div>
        <p className="text-[#8B949E] text-sm">No tasks yet</p>
        <p className="text-[#4A5568] text-xs mt-1">Add your first task above</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
      <AnimatePresence mode="popLayout">
        {todos.map((todo) => (
          <TodoCard
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
            isToggling={isToggling}
            isDeleting={isDeleting}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}