import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Command,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
  X,
  Clock,
  Zap,
  FileText,
  Folder,
  Settings,
  Plus,
  Hash,
  ChevronRight,
  Home,
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  category?: string;
  shortcut?: string;
  action: () => void;
}

export interface CommandGroup {
  label?: string;
  items: CommandItem[];
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups?: CommandGroup[];
  onSearch?: (query: string) => void;
  recentSearches?: string[];
  onClearRecentSearches?: () => void;
  placeholder?: string;
  emptyMessage?: string;
}

function cn(...inputs: (string | undefined | false | null)[]) {
  return twMerge(clsx(inputs));
}

interface FuzzyMatch {
  item: CommandItem;
  score: number;
  matches: [number, number][];
}

const fuzzySearch = (items: CommandItem[], query: string): FuzzyMatch[] => {
  if (!query.trim()) return items.map((item) => ({ item, score: 0, matches: [] }));

  const queryLower = query.toLowerCase();
  const results: FuzzyMatch[] = [];

  for (const item of items) {
    const labelLower = item.label.toLowerCase();
    const descLower = item.description?.toLowerCase() || '';

    let score = 0;
    const matches: [number, number][] = [];

    // Exact match at start (highest score)
    if (labelLower.startsWith(queryLower)) {
      score += 100;
      matches.push([0, query.length]);
    }
    // Exact match anywhere
    else if (labelLower.includes(queryLower)) {
      score += 50;
      const index = labelLower.indexOf(queryLower);
      matches.push([index, index + query.length]);
    }
    // Fuzzy match on label
    else {
      let queryIndex = 0;
      let labelIndex = 0;
      let matchStart = -1;
      let consecutive = 0;

      while (queryIndex < queryLower.length && labelIndex < labelLower.length) {
        if (queryLower[queryIndex] === labelLower[labelIndex]) {
          if (matchStart === -1) matchStart = labelIndex;
          consecutive++;
          queryIndex++;
        } else if (consecutive > 0) {
          if (consecutive >= 2) {
            score += consecutive * 10;
            matches.push([matchStart, labelIndex]);
          }
          consecutive = 0;
          matchStart = -1;
        }
        labelIndex++;
      }

      if (consecutive >= 2) {
        score += consecutive * 10;
        matches.push([matchStart, labelIndex]);
      }

      // Check description for matches
      if (descLower.includes(queryLower)) {
        score += 25;
      }
    }

    if (score > 0) {
      results.push({ item, score, matches });
    }
  }

  return results.sort((a, b) => b.score - a.score).map((r) => ({ ...r, score: 0 }));
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onOpenChange,
  groups = [],
  onSearch,
  recentSearches = [],
  onClearRecentSearches,
  placeholder = 'Search commands, topics, resources...',
  emptyMessage = 'No results found',
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Flatten all items for search
  const allItems = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  // Fuzzy search results
  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return fuzzySearch(allItems, query);
  }, [allItems, query]);

  // Show recent searches when no query
  const showRecentSearches = !query.trim() && recentSearches.length > 0;

  // Calculate visible items count for navigation
  const visibleItems = query.trim() ? searchResults : [];
  const maxIndex = Math.max(0, visibleItems.length - 1);

  // Reset state when opening
  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, maxIndex));
          break;
        case 'ArrowUp':
          event.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          event.preventDefault();
          if (visibleItems[selectedIndex]) {
            visibleItems[selectedIndex].item.action();
            onOpenChange(false);
          }
          break;
        case 'Escape':
          event.preventDefault();
          onOpenChange(false);
          break;
      }
    },
    [maxIndex, selectedIndex, visibleItems, onOpenChange]
  );

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selectedElement = listRef.current.querySelector(
        `[data-selected="true"]`
      ) as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [selectedIndex]);

  // Global keyboard shortcut (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [open, onOpenChange]);

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const renderItem = (item: CommandItem, index: number, isSelected: boolean) => (
    <motion.button
      key={item.id}
      data-selected={isSelected}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, delay: index * 0.02 }}
      onClick={() => {
        item.action();
        onOpenChange(false);
      }}
      onMouseEnter={() => setSelectedIndex(index)}
      className={cn(
        'flex w-full items-center gap-3 px-4 py-3 text-left',
        'rounded-lg transition-all duration-150',
        'focus:outline-none focus:bg-[hsl(var(--accent))]',
        isSelected
          ? 'bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]'
          : 'text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]'
      )}
    >
      {item.icon && (
        <span
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg',
            'transition-colors duration-150',
            isSelected
              ? 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]'
              : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
          )}
        >
          {item.icon}
        </span>
      )}
      <div className="flex flex-1 items-center justify-between gap-2 min-w-0">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium truncate">{item.label}</span>
            {item.category && (
              <span className="text-xs text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] px-1.5 py-0.5 rounded">
                {item.category}
              </span>
            )}
          </div>
          {item.description && (
            <p className="text-sm text-[hsl(var(--muted-foreground))] truncate mt-0.5">
              {item.description}
            </p>
          )}
        </div>
        {item.shortcut && (
          <kbd className="flex-shrink-0 text-xs text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] px-2 py-1 rounded font-mono">
            {item.shortcut}
          </kbd>
        )}
      </div>
      {isSelected && (
        <CornerDownLeft size={14} className="flex-shrink-0 text-[hsl(var(--primary))]" />
      )}
    </motion.button>
  );

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Command Palette */}
          <div className="fixed inset-x-4 top-[15%] z-50 mx-auto max-w-2xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-2xl overflow-hidden shadow-2xl"
              style={{
                boxShadow:
                  '0 32px 64px -12px hsl(0 0% 0% / 0.5), 0 16px 32px -8px hsl(0 0% 0% / 0.4), 0 0 0 1px hsl(var(--primary) / 0.1)',
              }}
            >
              {/* Header glow */}
              <div
                className="absolute inset-x-0 top-0 h-32 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at top, hsl(var(--primary) / 0.08) 0%, transparent 70%)',
                }}
              />

              {/* Search input */}
              <div className="relative flex items-center px-4 py-4 border-b border-[hsl(var(--border))]">
                <Search
                  size={20}
                  className="flex-shrink-0 text-[hsl(var(--muted-foreground))]"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                    onSearch?.(e.target.value);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                  className="flex-1 px-4 text-base bg-transparent outline-none text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))]"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="p-1 rounded hover:bg-[hsl(var(--accent))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
                <kbd className="ml-2 hidden sm:flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] px-2 py-1 rounded">
                  esc
                </kbd>
              </div>

              {/* Results */}
              <div
                ref={listRef}
                className="max-h-[400px] overflow-y-auto p-2"
              >
                {showRecentSearches && (
                  <div className="mb-2">
                    <div className="flex items-center justify-between px-3 py-2">
                      <div className="flex items-center gap-2 text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wider">
                        <Clock size={12} />
                        Recent
                      </div>
                      <button
                        onClick={onClearRecentSearches}
                        className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                    {recentSearches.map((search, index) => (
                      <button
                        key={search}
                        onClick={() => {
                          setQuery(search);
                          inputRef.current?.focus();
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left rounded-lg text-sm text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))] transition-colors"
                      >
                        <Clock size={14} className="text-[hsl(var(--muted-foreground))]" />
                        <span>{search}</span>
                      </button>
                    ))}
                  </div>
                )}

                {query.trim() && visibleItems.length === 0 && (
                  <div className="px-4 py-8 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="p-3 rounded-full bg-[hsl(var(--muted))]">
                        <Search size={24} className="text-[hsl(var(--muted-foreground))]" />
                      </div>
                      <p className="text-[hsl(var(--muted-foreground))]">{emptyMessage}</p>
                    </div>
                  </div>
                )}

                {query.trim() &&
                  visibleItems.map((result, index) =>
                    renderItem(result.item, index, index === selectedIndex)
                  )}

                {!query.trim() && groups.length > 0 && (
                  <div className="space-y-4">
                    {groups.map((group, groupIndex) => (
                      <div key={group.label || groupIndex}>
                        {group.label && (
                          <div className="px-3 py-2 text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wider flex items-center gap-2">
                            {group.label}
                          </div>
                        )}
                        <div className="space-y-1">
                          {group.items.map((item, itemIndex) => {
                            const globalIndex = groups
                              .slice(0, groupIndex)
                              .reduce((acc, g) => acc + g.items.length, 0) + itemIndex;
                            return renderItem(item, globalIndex, globalIndex === selectedIndex);
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-[hsl(var(--border))] bg-[hsl(var(--muted))]/30">
                <div className="flex items-center gap-4 text-xs text-[hsl(var(--muted-foreground))]">
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 bg-[hsl(var(--muted))] rounded">↑↓</kbd>
                    navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 bg-[hsl(var(--muted))] rounded">↵</kbd>
                    select
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
                    <Command size={12} />
                    K
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

CommandPalette.displayName = 'CommandPalette';

// Helper to build default commands
export const createDefaultCommands = (
  actions: {
    onNavigateHome?: () => void;
    onCreateTopic?: () => void;
    onCreateResource?: () => void;
    onOpenSettings?: () => void;
    onSearchTopics?: () => void;
    onSearchResources?: () => void;
  } = {}
): CommandGroup[] => [
  {
    label: 'Quick Actions',
    items: [
      {
        id: 'home',
        label: 'Go to Home',
        icon: <Home size={16} />,
        shortcut: 'G H',
        action: actions.onNavigateHome || (() => {}),
      },
      {
        id: 'create-topic',
        label: 'Create New Topic',
        icon: <Plus size={16} />,
        shortcut: 'C',
        action: actions.onCreateTopic || (() => {}),
      },
      {
        id: 'create-resource',
        label: 'Add Resource',
        icon: <FileText size={16} />,
        shortcut: 'R',
        action: actions.onCreateResource || (() => {}),
      },
    ],
  },
  {
    label: 'Search',
    items: [
      {
        id: 'search-topics',
        label: 'Search Topics',
        icon: <Hash size={16} />,
        shortcut: '/',
        action: actions.onSearchTopics || (() => {}),
      },
      {
        id: 'search-resources',
        label: 'Search Resources',
        icon: <Folder size={16} />,
        action: actions.onSearchResources || (() => {}),
      },
    ],
  },
  {
    label: 'Navigation',
    items: [
      {
        id: 'settings',
        label: 'Open Settings',
        icon: <Settings size={16} />,
        action: actions.onOpenSettings || (() => {}),
      },
    ],
  },
];

export default CommandPalette;