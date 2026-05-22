# Frontend Design Specification - Topic Manager

This document describes the frontend design system used in the ai-code-review project so you can replicate the same design for the topic-manager web application.

---

## 1. Design System

### Color System (CSS Variables with Tailwind integration)

The design uses CSS variables via Tailwind's color system. All colors use HSL values with Tailwind's `hsl()` function.

```css
/* Light Mode */
--background: 0 0% 100%;
--foreground: 222.2 84% 4.9%;
--card: 0 0% 100%;
--card-foreground: 222.2 84% 4.9%;
--popover: 0 0% 100%;
--popover-foreground: 222.2 84% 4.9%;
--primary: 217 91% 60%;        /* Webelight Blue */
--primary-foreground: 0 0% 100%;
--secondary: 270 70% 60%;      /* Webelight Purple */
--secondary-foreground: 0 0% 100%;
--muted: 210 40% 96.1%;
--muted-foreground: 215.4 16.3% 46.9%;
--accent: 217 91% 95%;
--accent-foreground: 217 91% 20%;
--destructive: 0 84.2% 60.2%;
--destructive-foreground: 0 0% 100%;
--border: 214.3 31.8% 91.4%;
--input: 214.3 31.8% 91.4%;
--ring: 217 91% 60%;

/* Dark Mode (.dark class on html element) */
--background: 222.2 84% 4.9%;
--foreground: 210 40% 98%;
--primary: 217 91% 65%;
--secondary: 270 70% 65%;
--muted: 217.2 32.6% 17.5%;
--muted-foreground: 215 20.2% 65.1%;
--accent: 217.2 32.6% 17.5%;
--border: 217.2 32.6% 17.5%;
```

### Tailwind Usage

```tsx
// Text colors
<p className="text-foreground">Primary text</p>
<p className="text-muted-foreground">Secondary/muted text</p>

// Background colors
<div className="bg-background">Page background</div>
<div className="bg-card">Card background</div>
<div className="bg-muted">Muted/gray background</div>

// Accent colors
<div className="bg-accent">Accent background</div>
<div className="text-accent-foreground">Accent text</div>

// Primary/Secondary
<button className="bg-primary text-primary-foreground">Primary</button>
<button className="bg-secondary text-secondary-foreground">Secondary</button>
```

---

## 2. Key Components

### Card Component (`@/components/ui/card.tsx`)

```tsx
import { cn } from '@/lib/utils';

<Card className="rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow">
  <CardHeader className="flex flex-col space-y-1.5 p-6">
    <CardTitle className="text-2xl font-semibold leading-none tracking-tight">
      Title Here
    </CardTitle>
    <CardDescription className="text-sm text-muted-foreground">
      Description text
    </CardDescription>
  </CardHeader>
  <CardContent className="p-6 pt-0">
    {/* Content */}
  </CardContent>
  <CardFooter className="flex items-center p-6 pt-0">
    {/* Footer actions */}
  </CardFooter>
</Card>
```

### Button Component (`@/components/ui/button.tsx`)

```tsx
import { Button } from '@/components/ui/button';

// Variants: default, destructive, outline, secondary, ghost, link
<Button variant="default">Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Outline</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Sizes: default, sm, lg, icon
<Button size="default">Default Size</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon">Icon</Button>

// States
<Button disabled>Disabled</Button>
<Button loading>Loading</Button>
```

### Input Component (`@/components/ui/input.tsx`)

```tsx
import { Input } from '@/components/ui/input';

<Input
  type="text"
  placeholder="Enter text..."
  className="max-w-md"
/>

// With label and error
<div className="space-y-2">
  <label className="text-sm font-medium">Label</label>
  <Input />
  <p className="text-sm text-destructive">Error message</p>
</div>
```

### Select Component (`@/components/ui/select.tsx`)

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

<Select onValueChange={(value) => handleChange(value)}>
  <SelectTrigger className="w-[200px]">
    <SelectValue placeholder="Select an option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>
```

### Badge Component (`@/components/ui/badge.tsx`)

```tsx
import { Badge } from '@/components/ui/badge';

// Variants: default, secondary, destructive, outline
<Badge variant="default">Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Destructive</Badge>
<Badge variant="outline">Outline</Badge>

// With custom styling
<Badge className="bg-green-100 text-green-800 hover:bg-green-100">
  Easy
</Badge>
```

### Separator Component (`@/components/ui/separator.tsx`)

```tsx
import { Separator } from '@/components/ui/separator';

<Separator />

// With orientation
<Separator className="my-4" />
<Separator orientation="vertical" className="h-4" />
```

### Tabs Component (`@/components/ui/tabs.tsx`)

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

<Tabs defaultValue="tab1">
  <TabsList>
    <TabsTrigger value="tab1">Tab 1</TabsTrigger>
    <TabsTrigger value="tab2">Tab 2</TabsTrigger>
  </TabsList>
  <TabsContent value="tab1">Content 1</TabsContent>
  <TabsContent value="tab2">Content 2</TabsContent>
</Tabs>
```

### Dialog/Modal Component (`@/components/ui/dialog.tsx`)

```tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';

<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">Open Dialog</Button>
  </DialogTrigger>
  <DialogContent className="sm:max-w-[425px]">
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
      <DialogDescription>Description text</DialogDescription>
    </DialogHeader>
    <div className="py-4">
      {/* Dialog content */}
    </div>
    <DialogFooter>
      <Button type="submit">Save changes</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

## 3. Layout Structure

### Main Layout with Collapsible Sidebar (`@/components/Layout.tsx`)

The app uses a sidebar layout pattern:

```tsx
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

<div className="min-h-screen bg-background">
  {/* Desktop Sidebar */}
  <aside className={cn(
    "fixed inset-y-0 left-0 z-50 hidden border-r bg-card transition-all duration-300 lg:block",
    sidebarCollapsed ? "w-16" : "w-64"
  )}>
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg">
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-tight">App Name</span>
            <span className="text-xs text-muted-foreground">by Webelight</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link key={item.name} to={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'group relative flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all gap-3',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 rounded-lg bg-primary"
                    style={{ zIndex: -1 }}
                    transition={{ type: 'spring', duration: 0.5 }}
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Theme Toggle */}
      <div className="flex items-center rounded-lg bg-muted p-3">
        <span className="text-sm font-medium">Theme</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(actualTheme === 'dark' ? 'light' : 'dark')}
        >
          {actualTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>

      {/* Footer */}
      <div className="border-t p-4">
        <a href="https://www.webelight.com" target="_blank" rel="noopener noreferrer">
          Powered by Webelight Solutions
        </a>
      </div>
    </div>
  </aside>

  {/* Main Content */}
  <main className={cn(
    "transition-all duration-300",
    sidebarCollapsed ? "lg:pl-16" : "lg:pl-64"
  )}>
    <div className="mx-auto p-6 lg:p-8">
      {children}
    </div>
  </main>
</div>
```

### Mobile Responsive Header

```tsx
{/* Mobile Header */}
<header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-card px-4 lg:hidden">
  <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
    {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
  </Button>
  <a className="flex items-center gap-2">
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600">
      <Icon className="h-5 w-5 text-white" />
    </div>
    <span className="text-xs font-bold">App Name</span>
  </a>
  <div className="ml-auto">
    <Button variant="ghost" size="icon" onClick={() => toggleTheme()}>
      {actualTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  </div>
</header>
```

---

## 4. Page Structure Pattern

### Typical Page with Cards Grid

```tsx
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function PageName() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Page Title</h1>
          <p className="text-muted-foreground">Page description</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add New
        </Button>
      </div>

      {/* Filter/Search Bar */}
      <div className="flex flex-wrap items-center gap-4">
        <Input placeholder="Search..." className="max-w-sm" />
        <Select>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="option1">Option 1</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Cards Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{item.name}</CardTitle>
                  <Badge variant="outline">{item.category}</Badge>
                </div>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Card content */}
              </CardContent>
              <CardFooter className="flex items-center gap-2">
                <Button variant="outline" size="sm">View</Button>
                <Button variant="destructive" size="sm">Delete</Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-4">
            <Icon className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">No items found</h3>
          <p className="text-sm text-muted-foreground">Get started by creating a new item.</p>
          <Button className="mt-4">
            <Plus className="mr-2 h-4 w-4" />
            Add New
          </Button>
        </div>
      )}
    </div>
  );
}
```

---

## 5. Form Patterns

### Add Topic Form

```tsx
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AddTopicForm() {
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [majorTopic, setMajorTopic] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Topic</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Topic Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter topic name"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Major Topic</label>
            <Select value={majorTopic} onValueChange={setMajorTopic}>
              <SelectTrigger>
                <SelectValue placeholder="Select major topic" />
              </SelectTrigger>
              <SelectContent>
                {majorTopics.map((topic) => (
                  <SelectItem key={topic.id} value={topic.id}>
                    {topic.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Difficulty</label>
            <Select value={difficulty} onValueChange={setDifficulty}>
              <SelectTrigger>
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Easy">
                  <Badge className="bg-green-100 text-green-800 mr-2">Easy</Badge>
                </SelectItem>
                <SelectItem value="Medium">
                  <Badge className="bg-yellow-100 text-yellow-800 mr-2">Medium</Badge>
                </SelectItem>
                <SelectItem value="Hard">
                  <Badge className="bg-red-100 text-red-800 mr-2">Hard</Badge>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button type="submit">Add Topic</Button>
            <Button type="button" variant="outline" onClick={() => reset()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
```

---

## 6. Animation Patterns

### Framer Motion Usage

```tsx
import { motion } from 'framer-motion';

// Page entrance animation
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  {children}
</motion.div>

// Staggered list animation
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3, delay: index * 0.05 }}
>
  {item}
</motion.div>

// Hover scale animation
<motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
  {children}
</motion.div>
```

---

## 7. Utility Patterns

### cn() utility (`@/lib/utils.ts`)

```tsx
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage
<div className={cn('base-class', condition && 'conditional-class', 'another-class')} />
```

---

## 8. Icons

Uses `lucide-react` for all icons:

```tsx
import {
  LayoutDashboard,
  FileSearch,
  Moon,
  Sun,
  Menu,
  X,
  Bot,
  ChevronRight,
  LogOut,
  User,
  BarChart3,
  Plus,
  Trash2,
  Edit,
  Eye,
  Settings,
  Key,
  FolderGit2,
  Users,
  ExternalLink,
  Calendar,
  Clock,
  Tag,
  Filter,
  Search,
} from 'lucide-react';
```

---

## 9. Dark/Light Theme Toggle

```tsx
// In ThemeContext
const { theme, setTheme, actualTheme } = useTheme();

// Toggle function
<Button onClick={() => setTheme(actualTheme === 'dark' ? 'light' : 'dark')}>
  {actualTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
</Button>

// The actualTheme is computed as:
// - If theme is 'system', return system preference
// - Otherwise return the explicit theme setting
```

---

## 10. Responsive Design

```tsx
// Mobile only
<div className="block lg:hidden">{/* mobile content */}</div>

// Desktop only
<div className="hidden lg:block">{/* desktop content */}</div>

// Responsive grid
<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
```

---

## 11. Common Tailwind Classes Reference

| Purpose | Classes |
|---------|---------|
| Spacing | `p-4`, `px-4`, `py-2`, `m-4`, `mx-auto`, `space-y-4`, `gap-4` |
| Text | `text-sm`, `text-lg`, `text-2xl`, `font-bold`, `font-semibold`, `tracking-tight` |
| Colors | `text-foreground`, `text-muted-foreground`, `bg-primary`, `bg-muted` |
| Borders | `border`, `border-b`, `rounded-lg`, `rounded-xl` |
| Shadows | `shadow-sm`, `shadow-md`, `hover:shadow-lg` |
| Transitions | `transition-all`, `transition-colors`, `duration-300` |
| Layout | `flex`, `grid`, `items-center`, `justify-between`, `gap-4` |