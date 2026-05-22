import { motion } from 'framer-motion';
import { Trash2, Check } from 'lucide-react';
import { Todo } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface TodoCardProps {
  todo: Todo;
  onToggle: (id: string, isCompleted: boolean) => void;
  onDelete: (id: string) => void;
  isToggling: boolean;
  isDeleting: boolean;
}

const priorityConfig = {
  high: {
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    text: 'text-red-400',
    label: 'High',
  },
  medium: {
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/30',
    text: 'text-yellow-400',
    label: 'Medium',
  },
  low: {
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
    text: 'text-green-400',
    label: 'Low',
  },
};

export function TodoCard({ todo, onToggle, onDelete, isToggling, isDeleting }: TodoCardProps) {
  const priority = priorityConfig[todo.priority];
  const isTemp = todo.id.startsWith('temp-');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.2 }}
      className={`
        group flex items-center gap-4 p-4 rounded-xl border
        bg-[#161B22]/50 backdrop-blur-sm
        ${todo.is_completed ? 'border-[#30363D]/50 opacity-60' : 'border-[#30363D]'}
        hover:border-[#FFB000]/30 hover:bg-[#161B22]
        transition-all duration-200
        ${isTemp ? 'opacity-50' : ''}
      `}
    >
      {/* Checkbox */}
      <motion.button
        onClick={() => !isTemp && onToggle(todo.id, !todo.is_completed)}
        disabled={isTemp || isToggling || isDeleting}
        whileTap={{ scale: 0.9 }}
        className={`
          w-5 h-5 rounded-md border-2 flex items-center justify-center
          flex-shrink-0 transition-all duration-200
          ${todo.is_completed
            ? 'bg-[#FFB000] border-[#FFB000]'
            : 'border-[#4A5568] hover:border-[#FFB000]'
          }
          ${isTemp || isToggling || isDeleting ? 'cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        {todo.is_completed && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.15 }}
          >
            <Check className="w-3 h-3 text-[#0D1117]" strokeWidth={3} />
          </motion.div>
        )}
      </motion.button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={`
          text-sm font-medium truncate transition-all duration-200
          ${todo.is_completed ? 'line-through text-[#8B949E]' : 'text-white'}
        `}>
          {todo.name}
        </p>
        <p className="text-xs text-[#8B949E] mt-0.5">
          {formatDistanceToNow(new Date(todo.created_at), { addSuffix: true })}
        </p>
      </div>

      {/* Priority Badge */}
      <div className={`
        px-2.5 py-1 rounded-md text-xs font-medium border
        ${priority.bg} ${priority.border} ${priority.text}
      `}>
        {priority.label}
      </div>

      {/* Delete Button */}
      <motion.button
        onClick={() => !isTemp && onDelete(todo.id)}
        disabled={isTemp || isToggling || isDeleting}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={`
          p-2 rounded-lg text-[#8B949E] hover:text-red-400
          hover:bg-red-500/10 opacity-0 group-hover:opacity-100
          transition-all duration-200
          ${isTemp || isToggling || isDeleting ? 'cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <Trash2 className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}