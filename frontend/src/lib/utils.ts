import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatIndianTime(dateInput: string | number | Date): string {
  if (!dateInput) return ''
  
  let date: Date
  if (typeof dateInput === 'string') {
    const hasTimezone = dateInput.endsWith('Z') || /[+-]\d{2}(:?\d{2})?$/.test(dateInput);
    if (!hasTimezone) {
      if (dateInput.includes('T')) {
        date = new Date(dateInput + 'Z')
      } else {
        date = new Date(dateInput.replace(' ', 'T') + 'Z')
      }
    } else {
      date = new Date(dateInput)
    }
  } else {
    date = new Date(dateInput)
  }

  if (isNaN(date.getTime())) {
    return ''
  }

  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'numeric',
    year: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
    hour12: false
  }

  const formatter = new Intl.DateTimeFormat('en-IN', options)
  const parts = formatter.formatToParts(date)
  
  const day = parts.find(p => p.type === 'day')?.value || ''
  const month = parts.find(p => p.type === 'month')?.value || ''
  const year = parts.find(p => p.type === 'year')?.value || ''

  return `${day}/${month}/${year}`
}
