"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AppData, Habit, loadData, saveData, getDaysInMonth,
  getFirstDayOfWeek, dateKey, toggleHabit, getHabitStats,
  getOverallProgress, getDailyProgress, MONTH_NAMES, DEFAULT_HABITS
} from "@/lib/data";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Area, AreaChart, CartesianGrid } from "recharts";
import { ChevronLeft, ChevronRight, Plus, Settings, Trash2, Check, X } from "lucide-react";

// ─── WEEK DAYS ───────────────────────────────────────────────────────────────
const WEEKDAYS = ["Sat","Sun","Mon","Tue","Wed","Thu","Fri"];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
// Map JS getDay() to our Sat-starting column index
function dayToCol(jsDay: number): number {
  // JS: 0=Sun,1=Mon,...,6=Sat
  // We want: 0=Sat,1=Sun,2=Mon,...,6=Fri
  return (jsDay + 1) % 7;
}

function getWeekNumber(day: number, year: number, month: number): number {
  const col = dayToCol(new Date(year, month - 1, day).getDay());
  const firstCol = dayToCol(new Date(year, month - 1, 1).getDay());
  return Math.floor((day - 1 + firstCol) / 7);
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function HabitTrackerApp() {
  const [data, setData] = useState<AppData | null>(null);
  const [activeTab, setActiveTab] = useState<"tracker" | "overview" | "settings">("tracker");
  const [editingHabit, setEditingHabit] = useState<string | null>(null);

  // Load from localStorage
  useEffect(() => {
    setData(loadData());
  }, []);

  // Save whenever data changes
  useEffect(() => {
    if (data) saveData(data);
  }, [data]);

  const setMonth = useCallback((year: number, month: number) => {
    setData(prev => prev ? { ...prev, year, month } : prev);
  }, []);

  if (!data) return (
    <div className="flex items-center justify-center min-h-screen">
      <div style={{ color: "#c8a96e", fontSize: 18 }}>Loading...</div>
    </div>
  );

  const prevMonth = () => {
    const m = data.month === 1 ? 12 : data.month - 1;
    const y = data.month === 1 ? data.year - 1 : data.year;
    setMonth(y, m);
  };
  const nextMonth = () => {
    const m = data.month === 12 ? 1 : data.month + 1;
    const y = data.month === 12 ? data.year + 1 : data.year;
    setMonth(y, m);
  };

  const handleToggle = (habitId: string, date: string) => {
    setData(prev => {
      if (!prev) return prev;
      return { ...prev, logs: toggleHabit(prev.logs, date, habitId) };
    });
  };

  const stats = getHabitStats(data.habits, data.logs, data.year, data.month);
  const overall = getOverallProgress(data.habits, data.logs, data.year, data.month);
  const dailyProgress = getDailyProgress(data.logs, data.habits, data.year, data.month);
  const days = getDaysInMonth(data.year, data.month);

  // Build weeks
  const numWeeks = Math.ceil((dayToCol(new Date(data.year, data.month - 1, 1).getDay()) + days) / 7);

  return (
    <div style={{ minHeight: "100vh", background: "#f7f4eb", padding: "16px" }}>
      {/* ── HEADER ── */}
      <div style={{
        background: "white",
        borderRadius: 12,
        padding: "16px 24px",
        marginBottom: 16,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        flexWrap: "wrap",
        gap: 12,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 28, fontWeight: 900, letterSpacing: -1, color: "#2a2a2a" }}>
            📅 HABIT TRACKER
          </span>
        </div>
        {/* Month Nav */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={prevMonth} style={navBtn}>
            <ChevronLeft size={16} />
          </button>
          <div style={{
            background: "var(--cream)",
            padding: "6px 18px",
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 15,
            color: "#2a2a2a",
            minWidth: 140,
            textAlign: "center",
          }}>
            {MONTH_NAMES[data.month - 1].toUpperCase()} {data.year}
          </div>
          <button onClick={nextMonth} style={navBtn}>
            <ChevronRight size={16} />
          </button>
        </div>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 4 }}>
          {(["tracker","overview","settings"] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: "7px 16px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 13,
              background: activeTab === tab ? "#c8a96e" : "#f0ebe0",
              color: activeTab === tab ? "white" : "#555",
              transition: "all 0.15s",
            }}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* ── TRACKER TAB ── */}
      {activeTab === "tracker" && (
        <TrackerGrid
          data={data}
          days={days}
          numWeeks={numWeeks}
          stats={stats}
          onToggle={handleToggle}
        />
      )}

      {/* ── OVERVIEW TAB ── */}
      {activeTab === "overview" && (
        <OverviewTab
          data={data}
          stats={stats}
          overall={overall}
          dailyProgress={dailyProgress}
          days={days}
        />
      )}

      {/* ── SETTINGS TAB ── */}
      {activeTab === "settings" && (
        <SettingsTab data={data} setData={setData} />
      )}
    </div>
  );
}

// ─── NAV BUTTON STYLE ─────────────────────────────────────────────────────────
const navBtn: React.CSSProperties = {
  background: "#f0ebe0",
  border: "none",
  borderRadius: 8,
  padding: "6px 10px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  color: "#555",
};

// ─── TRACKER GRID ─────────────────────────────────────────────────────────────
function TrackerGrid({ data, days, numWeeks, stats, onToggle }: {
  data: AppData;
  days: number;
  numWeeks: number;
  stats: ReturnType<typeof getHabitStats>;
  onToggle: (habitId: string, date: string) => void;
}) {
  const today = new Date();
  const todayKey = dateKey(today.getFullYear(), today.getMonth() + 1, today.getDate());

  // Build columns: for each week (0..numWeeks-1) and each weekday (0..6 = Sat..Fri)
  // figure out which day number that cell corresponds to
  const firstColOfDay1 = dayToCol(new Date(data.year, data.month - 1, 1).getDay());

  // Build grid: array of week-groups
  // Each week-group has 7 slots (Sat-Fri), some may be null
  interface WeekGroup {
    weekNum: number;
    days: (number | null)[];
  }
  const weeks: WeekGroup[] = [];
  for (let w = 0; w < numWeeks; w++) {
    const wDays: (number | null)[] = [];
    for (let wd = 0; wd < 7; wd++) {
      const dayNum = w * 7 + wd - firstColOfDay1 + 1;
      wDays.push(dayNum >= 1 && dayNum <= days ? dayNum : null);
    }
    weeks.push({ weekNum: w + 1, days: wDays });
  }

  return (
    <div style={{ background: "white", borderRadius: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", overflow: "auto" }}>
      <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 900 }}>
        <thead>
          {/* Row 1: DAILY HABITS | GOALS | WEEK headers */}
          <tr>
            <th style={th({ w: 180, sticky: true, bg: "#f5f0dc" })}>DAILY HABITS</th>
            <th style={th({ w: 50, bg: "#f5f0dc" })}>GOALS</th>
            {weeks.map((wg, wi) => (
              <th key={wi} colSpan={7} style={{
                ...th({ bg: wi % 2 === 0 ? "#fdf9ee" : "#f5f0dc" }),
                textAlign: "center",
                fontWeight: 700,
                fontSize: 12,
                letterSpacing: 0.5,
                color: "#2a2a2a",
              }}>
                WEEK {wg.weekNum}
              </th>
            ))}
            <th style={th({ w: 140, bg: "#e8dfc0" })}>COMPLETED</th>
            <th style={th({ w: 50, bg: "#e8dfc0" })}>LEFT</th>
            <th style={th({ w: 60, bg: "#e8dfc0" })}>%</th>
            <th style={th({ w: 120, bg: "#e8dfc0" })}>PROGRESS</th>
          </tr>
          {/* Row 2: weekday labels */}
          <tr>
            <th style={th({ w: 180, sticky: true, bg: "#f5f0dc" })} />
            <th style={th({ w: 50, bg: "#f5f0dc" })} />
            {weeks.map((wg, wi) =>
              WEEKDAYS.map((wd, wdi) => (
                <th key={`${wi}-${wdi}`} style={{
                  ...th({ bg: wi % 2 === 0 ? "#fdf9ee" : "#f5f0dc", w: 32 }),
                  fontSize: 10,
                  fontWeight: 600,
                  color: "#888",
                  padding: "4px 2px",
                }}>
                  {wd}
                </th>
              ))
            )}
            <th style={th({ w: 140, bg: "#e8dfc0" })} />
            <th style={th({ w: 50, bg: "#e8dfc0" })} />
            <th style={th({ w: 60, bg: "#e8dfc0" })} />
            <th style={th({ w: 120, bg: "#e8dfc0" })} />
          </tr>
          {/* Row 3: day numbers */}
          <tr>
            <th style={th({ w: 180, sticky: true, bg: "#f5f0dc" })} />
            <th style={th({ w: 50, bg: "#f5f0dc" })} />
            {weeks.map((wg, wi) =>
              wg.days.map((d, di) => {
                const isToday = d !== null && dateKey(data.year, data.month, d) === todayKey;
                return (
                  <th key={`${wi}-${di}`} style={{
                    ...th({ bg: wi % 2 === 0 ? "#fdf9ee" : "#f5f0dc", w: 32 }),
                    fontSize: 10,
                    fontWeight: isToday ? 800 : 400,
                    color: isToday ? "#c8a96e" : "#aaa",
                    padding: "3px 2px",
                  }}>
                    {d !== null ? String(d).padStart(2, "0") : ""}
                  </th>
                );
              })
            )}
            <th style={th({ w: 140, bg: "#e8dfc0" })} />
            <th style={th({ w: 50, bg: "#e8dfc0" })} />
            <th style={th({ w: 60, bg: "#e8dfc0" })} />
            <th style={th({ w: 120, bg: "#e8dfc0" })} />
          </tr>
        </thead>
        <tbody>
          {data.habits.map((habit, hi) => {
            const s = stats[hi];
            return (
              <tr key={habit.id} style={{ borderBottom: "1px solid #f0ebe0" }}>
                {/* Habit name */}
                <td style={{
                  ...tdStyle,
                  position: "sticky",
                  left: 0,
                  background: hi % 2 === 0 ? "white" : "#fdfcf8",
                  fontWeight: 500,
                  fontSize: 13,
                  padding: "6px 12px",
                  whiteSpace: "nowrap",
                  zIndex: 2,
                  borderRight: "1px solid #f0ebe0",
                }}>
                  <span style={{ marginRight: 6 }}>{habit.emoji}</span>{habit.name}
                </td>
                {/* Goal */}
                <td style={{ ...tdStyle, textAlign: "center", fontSize: 12, color: "#888", background: hi % 2 === 0 ? "white" : "#fdfcf8" }}>
                  {habit.goal}
                </td>
                {/* Checkboxes */}
                {weeks.map((wg, wi) =>
                  wg.days.map((d, di) => {
                    if (d === null) return <td key={`${wi}-${di}`} style={{ background: "#fafaf8", borderRight: "1px solid #f5f0ee" }} />;
                    const key = dateKey(data.year, data.month, d);
                    const done = (data.logs[key] || []).includes(habit.id);
                    const isToday = key === todayKey;
                    return (
                      <td key={`${wi}-${di}`} style={{
                        ...tdStyle,
                        textAlign: "center",
                        padding: "4px 2px",
                        background: isToday ? "#fffbf0" : (wi % 2 === 0 ? "white" : "#fdfcf8"),
                      }}>
                        <input
                          type="checkbox"
                          className="habit-checkbox"
                          checked={done}
                          onChange={() => onToggle(habit.id, key)}
                          title={`${habit.name} - ${key}`}
                        />
                      </td>
                    );
                  })
                )}
                {/* Stats */}
                <td style={{ ...tdStyle, textAlign: "center", fontSize: 12, fontWeight: 600, background: "#fdf9ee" }}>
                  {s.completed}
                </td>
                <td style={{ ...tdStyle, textAlign: "center", fontSize: 12, color: s.left > 0 ? "#e57373" : "#81c784", background: "#fdf9ee" }}>
                  {s.left}
                </td>
                <td style={{ ...tdStyle, textAlign: "center", fontSize: 12, fontWeight: 700, color: "#c8a96e", background: "#fdf9ee" }}>
                  {s.pct}%
                </td>
                <td style={{ ...tdStyle, background: "#fdf9ee", padding: "4px 8px" }}>
                  <div style={{ background: "#f0ebe0", borderRadius: 4, height: 12, overflow: "hidden" }}>
                    <div style={{
                      height: "100%",
                      width: `${Math.min(s.pct, 100)}%`,
                      background: habit.color,
                      borderRadius: 4,
                      transition: "width 0.3s",
                    }} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const tdStyle: React.CSSProperties = {
  borderRight: "1px solid #f5f0ee",
  borderBottom: "1px solid #f0ebe0",
};

function th({ w, sticky = false, bg = "white" }: { w?: number; sticky?: boolean; bg?: string }): React.CSSProperties {
  return {
    background: bg,
    padding: "8px 6px",
    fontSize: 11,
    fontWeight: 700,
    textAlign: "center",
    border: "1px solid #e8dfc0",
    whiteSpace: "nowrap",
    width: w,
    minWidth: w,
    ...(sticky ? { position: "sticky", left: 0, zIndex: 3 } : {}),
  };
}

// ─── OVERVIEW TAB ─────────────────────────────────────────────────────────────
function OverviewTab({ data, stats, overall, dailyProgress, days }: {
  data: AppData;
  stats: ReturnType<typeof getHabitStats>;
  overall: { totalCompleted: number; totalPossible: number; pct: number };
  dailyProgress: { day: number; done: number; total: number; pct: number }[];
  days: number;
}) {
  const pieData = [
    { name: "Completed", value: Math.round(overall.pct * 10) / 10 },
    { name: "Left", value: Math.round((100 - overall.pct) * 10) / 10 },
  ];

  // Top 10 habits sorted by completion
  const sorted = [...stats].sort((a, b) => b.pct - a.pct);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      {/* Area chart - full width */}
      <div style={{ ...card, gridColumn: "1 / -1" }}>
        <h3 style={cardTitle}>DAILY COMPLETION CHART — {MONTH_NAMES[data.month - 1].toUpperCase()} {data.year}</h3>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={dailyProgress} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="pctGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c8a96e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#c8a96e" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe0" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} tickFormatter={v => `${v}%`} />
            <Tooltip formatter={(v: number) => [`${v.toFixed(1)}%`, "Completion"]} />
            <Area type="monotone" dataKey="pct" stroke="#c8a96e" strokeWidth={2} fill="url(#pctGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Donut chart */}
      <div style={card}>
        <h3 style={cardTitle}>OVERVIEW DAILY PROGRESS</h3>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
          <ResponsiveContainer width={220} height={220}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                startAngle={90}
                endAngle={-270}
                dataKey="value"
              >
                <Cell fill="#f5f0dc" />
                <Cell fill="#d4c9a0" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: "#888", fontWeight: 600 }}>COMPLETED</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#c8a96e" }}>{overall.pct.toFixed(1)}%</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "#888", fontWeight: 600 }}>LEFT</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#aaa" }}>{(100 - overall.pct).toFixed(1)}%</div>
            </div>
            <div style={{ marginTop: 12, fontSize: 12, color: "#888" }}>
              {overall.totalCompleted}/{overall.totalPossible} total
            </div>
          </div>
        </div>
      </div>

      {/* Top 10 habits */}
      <div style={card}>
        <h3 style={cardTitle}>TOP 10 DAILY HABITS</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            {sorted.map((s, i) => (
              <tr key={s.habit.id} style={{ borderBottom: "1px solid #f5f0ee" }}>
                <td style={{ padding: "7px 8px", fontSize: 13, fontWeight: 700, color: "#aaa", width: 28 }}>{i + 1}</td>
                <td style={{ padding: "7px 4px", fontSize: 13, textAlign: "center" }}>{s.habit.emoji}</td>
                <td style={{ padding: "7px 8px", fontSize: 13, flex: 1 }}>{s.habit.name}</td>
                <td style={{ padding: "7px 8px", fontSize: 13, fontWeight: 700, color: "#c8a96e", textAlign: "right" }}>{s.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bar chart progress */}
      <div style={{ ...card, gridColumn: "1 / -1" }}>
        <h3 style={cardTitle}>HABIT PROGRESS — COMPLETED vs GOAL</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={stats.map(s => ({ name: s.habit.name.slice(0, 16), completed: s.completed, goal: s.habit.goal }))} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe0" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="goal" fill="#e8dfc0" radius={[3,3,0,0]} name="Goal" />
            <Bar dataKey="completed" fill="#c8a96e" radius={[3,3,0,0]} name="Completed" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const card: React.CSSProperties = {
  background: "white",
  borderRadius: 12,
  padding: 20,
  boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
};

const cardTitle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 800,
  letterSpacing: 0.5,
  color: "#2a2a2a",
  margin: "0 0 16px 0",
  padding: "8px 12px",
  background: "#f5f0dc",
  borderRadius: 8,
  textAlign: "center",
};

// ─── SETTINGS TAB ─────────────────────────────────────────────────────────────
function SettingsTab({ data, setData }: { data: AppData; setData: React.Dispatch<React.SetStateAction<AppData | null>> }) {
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("⭐");
  const [newGoal, setNewGoal] = useState(30);
  const [newColor, setNewColor] = useState("#c8a96e");

  const addHabit = () => {
    if (!newName.trim()) return;
    const habit: Habit = {
      id: Date.now().toString(),
      name: newName.trim(),
      emoji: newEmoji,
      goal: newGoal,
      color: newColor,
    };
    setData(prev => prev ? { ...prev, habits: [...prev.habits, habit] } : prev);
    setNewName("");
    setNewEmoji("⭐");
    setNewGoal(30);
  };

  const deleteHabit = (id: string) => {
    setData(prev => prev ? { ...prev, habits: prev.habits.filter(h => h.id !== id) } : prev);
  };

  const updateGoal = (id: string, goal: number) => {
    setData(prev => prev ? { ...prev, habits: prev.habits.map(h => h.id === id ? { ...h, goal } : h) } : prev);
  };

  const resetToDefault = () => {
    if (confirm("Reset all habits to default? Logs will be kept.")) {
      setData(prev => prev ? { ...prev, habits: DEFAULT_HABITS } : prev);
    }
  };

  const clearLogs = () => {
    if (confirm("Clear ALL habit logs? This cannot be undone.")) {
      setData(prev => prev ? { ...prev, logs: {} } : prev);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      {/* Manage habits */}
      <div style={{ ...card, gridColumn: "1 / -1" }}>
        <h3 style={cardTitle}>MANAGE HABITS</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.habits.map(habit => (
            <div key={habit.id} style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 14px",
              background: "#fdfcf8",
              borderRadius: 8,
              border: "1px solid #f0ebe0",
            }}>
              <span style={{ fontSize: 20, width: 28, textAlign: "center" }}>{habit.emoji}</span>
              <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{habit.name}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 12, color: "#888" }}>Goal:</span>
                <input
                  type="number"
                  value={habit.goal}
                  min={1} max={31}
                  onChange={e => updateGoal(habit.id, parseInt(e.target.value) || 1)}
                  style={{
                    width: 50, padding: "3px 6px", border: "1px solid #ddd",
                    borderRadius: 5, fontSize: 13, textAlign: "center",
                  }}
                />
              </div>
              <div style={{ width: 24, height: 24, borderRadius: "50%", background: habit.color }} />
              <button onClick={() => deleteHabit(habit.id)} style={{
                background: "#fee2e2", border: "none", borderRadius: 6,
                padding: "5px 8px", cursor: "pointer", color: "#e57373",
              }}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Add new habit */}
      <div style={card}>
        <h3 style={cardTitle}>ADD NEW HABIT</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input
            type="text"
            placeholder="Habit name..."
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addHabit()}
            style={inputStyle}
          />
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              placeholder="Emoji"
              value={newEmoji}
              onChange={e => setNewEmoji(e.target.value)}
              style={{ ...inputStyle, width: 70 }}
              maxLength={2}
            />
            <input
              type="number"
              placeholder="Goal (days)"
              value={newGoal}
              min={1} max={31}
              onChange={e => setNewGoal(parseInt(e.target.value) || 30)}
              style={{ ...inputStyle, flex: 1 }}
            />
            <input
              type="color"
              value={newColor}
              onChange={e => setNewColor(e.target.value)}
              style={{ ...inputStyle, width: 50, padding: 3, cursor: "pointer" }}
            />
          </div>
          <button onClick={addHabit} style={{
            background: "#c8a96e", color: "white", border: "none",
            borderRadius: 8, padding: "10px 16px", cursor: "pointer",
            fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center",
            gap: 8, justifyContent: "center",
          }}>
            <Plus size={16} /> Add Habit
          </button>
        </div>
      </div>

      {/* Danger zone */}
      <div style={card}>
        <h3 style={{ ...cardTitle, background: "#fee2e2", color: "#c53030" }}>DANGER ZONE</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button onClick={resetToDefault} style={{
            background: "#f5f0dc", border: "1px solid #e8dfc0",
            borderRadius: 8, padding: "10px 16px", cursor: "pointer",
            fontWeight: 600, fontSize: 13,
          }}>
            🔄 Reset to Default Habits
          </button>
          <button onClick={clearLogs} style={{
            background: "#fee2e2", border: "1px solid #fca5a5",
            borderRadius: 8, padding: "10px 16px", cursor: "pointer",
            fontWeight: 600, fontSize: 13, color: "#c53030",
          }}>
            🗑️ Clear All Logs
          </button>
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "8px 12px",
  border: "1px solid #e8dfc0",
  borderRadius: 8,
  fontSize: 13,
  background: "#fdfcf8",
  width: "100%",
};
