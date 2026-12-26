import { format, addWeeks, addMonths, nextSunday, isSunday, startOfDay } from 'date-fns'
import { ja } from 'date-fns/locale'

export function getUpcomingSundays(monthsAhead = 2): Date[] {
  const today = startOfDay(new Date())
  const endDate = addMonths(today, monthsAhead)
  const sundays: Date[] = []
  let current = isSunday(today) ? today : nextSunday(today)
  while (current <= endDate) {
    sundays.push(current)
    current = addWeeks(current, 1)
  }
  return sundays
}

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function formatDateJa(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date + 'T00:00:00') : date
  return format(d, 'M月d日（EEE）', { locale: ja })
}

export function generateTimeSlots(): string[] {
  const slots: string[] = []
  for (let h = 12; h <= 16; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`)
    if (h < 16) slots.push(`${String(h).padStart(2, '0')}:30`)
  }
  slots.push('17:00')
  return slots
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function isOverlapping(
  start1: string, end1: string,
  start2: string, end2: string
): boolean {
  return timeToMinutes(start1) < timeToMinutes(end2) &&
    timeToMinutes(end1) > timeToMinutes(start2)
}
