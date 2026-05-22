import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Loader2 } from 'lucide-react';
import { CreateTodoInput, Priority } from '../types';

interface TodoFormProps {
  onSubmit: (input: CreateTodoInput) => void;
  isLoading: boolean;
}

const priorityOptions: { value: Priority; label: string; color: string }[] = [
  { value: 'high', label: 'High', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  { value: 'low', label: 'Low', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
];

export function TodoForm({ onSubmit, isLoading }: TodoFormProps) {
  const [name, setName] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({ name: name.trim(), priority });
    setName('');
    setPriority('medium');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Add a new task..."
        className="flex-1 bg-[#0D1117] border border-[#30363D] rounded-lg px-4 py-2.5 text-white placeholder:text-[#8B949E] focus:outline-none focus:border-[#FFB000] focus:ring-1 focus:ring-[#FFB000]/30 transition-all"
        disabled={isLoading}
      />

      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as Priority)}
        className="bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFB000] cursor-pointer transition-all"
        disabled={isLoading}
      >
        {priorityOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <motion.button
        type="submit"
        disabled={!name.trim() || isLoading}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="bg-[#FFB000] text-[#0D1117] px-4 py-2.5 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#FFC733] transition-colors"
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Plus className="w-4 h-4" />
        )}
        <span>Add</span>
      </motion.button>
    </form>
  );
}