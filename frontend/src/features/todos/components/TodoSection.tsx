import { useTodos } from '../hooks/useTodos';
import { TodoForm } from './TodoForm';
import { TodoList } from './TodoList';
import { motion } from 'framer-motion';
import { CheckSquare } from 'lucide-react';

export function TodoSection() {
  const {
    todos,
    isLoading,
    createTodo,
    toggleComplete,
    deleteTodo,
    isCreating,
    isToggling,
    isDeleting,
  } = useTodos();

  const pendingCount = todos.filter(t => !t.is_completed).length;
  const completedCount = todos.filter(t => t.is_completed).length;

  return (
    <div>
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFB000]/10 flex items-center justify-center">
            <CheckSquare className="w-5 h-5 text-[#FFB000]" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Tasks</h2>
            <p className="text-xs text-[#8B949E]">
              {pendingCount > 0 ? `${pendingCount} pending` : 'All done!'}
              {completedCount > 0 && ` • ${completedCount} completed`}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Add Form */}
      <div className="mb-6">
        <TodoForm onSubmit={createTodo} isLoading={isCreating} />
      </div>

      {/* Todo List */}
      <TodoList
        todos={todos}
        isLoading={isLoading}
        onToggle={(id, isCompleted) => toggleComplete({ id, isCompleted })}
        onDelete={deleteTodo}
        isToggling={isToggling}
        isDeleting={isDeleting}
      />
    </div>
  );
}