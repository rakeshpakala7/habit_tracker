// Types
export interface Habit {
  id: string;
  name: string;
  emoji: string;
  goal: number; // days per month
  color: string;
}

export interface HabitLog {
  [date: string]: string[]; // date -> array of habit IDs completed
}

export interface AppData {
  habits: Habit[];
  logs: HabitLog;
  year: number;
  month: number; // 1-12
}

// Default habits matching the screenshot
export const DEFAULT_HABITS: Habit[] = [
  { id: "workout",   name: "Workout / Exercise", emoji: "🏋️",  goal: 30, color: "#f4a261" },
  { id: "water",     name: "Drink 3L Water",      emoji: "💧",  goal: 30, color: "#4fc3f7" },
  { id: "morning",   name: "Morning Walk",         emoji: "🚶",  goal: 30, color: "#81c784" },
  { id: "reading",   name: "Reading 10 Minutes",   emoji: "📖",  goal: 30, color: "#ba68c8" },
  { id: "meditation",name: "Meditation",           emoji: "🧘",  goal: 30, color: "#ff8a65" },
  { id: "study",     name: "Study / Skill Learning",emoji: "🎓", goal: 30, color: "#4db6ac" },
  { id: "sleep",     name: "Sleep 7-8 Hours",      emoji: "😴",  goal: 30, color: "#7986cb" },
  { id: "wakeup",    name: "Wake Up Early",         emoji: "🌅",  goal: 30, color: "#ffd54f" },
  { id: "nojunk",    name: "No Junk Food",          emoji: "🚫",  goal: 20, color: "#e57373" },
  { id: "planday",   name: "Plan Your Day",         emoji: "📝",  goal: 30, color: "#a1887f" },
];

// LocalStorage key
const STORAGE_KEY = "habit_tracker_data";

export function loadData(): AppData {
  if (typeof window === "undefined") {
    const now = new Date();
    return { habits: DEFAULT_HABITS, logs: {}, year: now.getFullYear(), month: now.getMonth() + 1 };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      return parsed;
    }
  } catch {}
  const now = new Date();
  return { habits: DEFAULT_HABITS, logs: {}, year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function saveData(data: AppData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function dateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function getFirstDayOfWeek(year: number, month: number): number {
  // 0=Sun, 6=Sat
  return new Date(year, month - 1, 1).getDay();
}

export function toggleHabit(logs: HabitLog, date: string, habitId: string): HabitLog {
  const existing = logs[date] || [];
  const updated = existing.includes(habitId)
    ? existing.filter(id => id !== habitId)
    : [...existing, habitId];
  return { ...logs, [date]: updated };
}

export function getHabitStats(habits: Habit[], logs: HabitLog, year: number, month: number) {
  const days = getDaysInMonth(year, month);
  return habits.map(habit => {
    let completed = 0;
    for (let d = 1; d <= days; d++) {
      const key = dateKey(year, month, d);
      if ((logs[key] || []).includes(habit.id)) completed++;
    }
    const left = habit.goal - completed;
    const pct = habit.goal > 0 ? Math.round((completed / habit.goal) * 100) : 0;
    return { habit, completed, left: Math.max(0, left), pct };
  });
}

export function getOverallProgress(habits: Habit[], logs: HabitLog, year: number, month: number) {
  const days = getDaysInMonth(year, month);
  const totalPossible = habits.reduce((sum, h) => sum + h.goal, 0);
  let totalCompleted = 0;
  habits.forEach(habit => {
    for (let d = 1; d <= days; d++) {
      const key = dateKey(year, month, d);
      if ((logs[key] || []).includes(habit.id)) totalCompleted++;
    }
  });
  const pct = totalPossible > 0 ? (totalCompleted / totalPossible) * 100 : 0;
  return { totalCompleted, totalPossible, pct };
}

export function getDailyProgress(logs: HabitLog, habits: Habit[], year: number, month: number) {
  const days = getDaysInMonth(year, month);
  const result = [];
  for (let d = 1; d <= days; d++) {
    const key = dateKey(year, month, d);
    const done = (logs[key] || []).length;
    result.push({ day: d, done, total: habits.length, pct: habits.length > 0 ? (done / habits.length) * 100 : 0 });
  }
  return result;
}

export const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];
