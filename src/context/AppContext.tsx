import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { io, Socket } from "socket.io-client";
import { supabase } from "@/lib/supabaseClient";
import { RealtimeChannel } from "@supabase/supabase-js";

export type Category = "Travail" | "Etude" | "Personnel";
export type RecurrenceType = "daily" | "weekly" | "custom_days";

export interface Task {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  category: Category;
  isRecurring: boolean;
  recurrenceType?: RecurrenceType;
  recurrenceDays?: number[]; // 0-6 for Sunday-Saturday
  recurrenceWeeks?: number; // 2, 3, 4
  isCompleted: boolean;
  completedAt?: string;
}

export interface SleepSchedule {
  bedtime: string;
  wakeupTime: string;
  isActive: boolean;
}

export interface SubGoal {
  id: string;
  name: string;
  isCompleted: boolean;
}

export interface Goal {
  id: string;
  name: string;
  deadline: string;
  subGoals: SubGoal[];
  createdAt: string;
}

interface AppState {
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    isLoggedIn: boolean;
  } | null;
  tasks: Task[];
  goals: Goal[];
  sleepSchedule: SleepSchedule | null;
  theme: "light" | "dark";
  notifications: string[];
}

interface AppContextType extends AppState {
  setUser: (user: AppState["user"]) => void;
  addTask: (task: Omit<Task, "id" | "isCompleted">) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskCompletion: (id: string) => Promise<void>;
  addGoal: (goal: Omit<Goal, "id" | "createdAt">) => Promise<void>;
  updateGoal: (id: string, updates: Partial<Goal>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  setSleepSchedule: (schedule: SleepSchedule) => Promise<void>;
  toggleTheme: () => void;
  addNotification: (message: string) => void;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

let socket: Socket | null = null;

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem("farloul_theme");
    return {
      user: null,
      tasks: [],
      goals: [],
      sleepSchedule: null,
      theme: (saved as any) || "dark",
      notifications: [],
    };
  });

  const [tasksChannel, setTasksChannel] = useState<RealtimeChannel | null>(
    null,
  );
  // Initial Auth Check
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const savedUser = localStorage.getItem("farloul_user");
        if (savedUser) {
          setState((prev) => ({ ...prev, user: JSON.parse(savedUser) }));
        }
      } catch (err) {
        console.error("Auth check failed", err);
      }
    };
    checkAuth();
  }, []);

  // Sync Data on Login (Mocked)
  useEffect(() => {
    if (state.user) {
      // Load Tasks from LocalStorage
      const savedTasks = localStorage.getItem(`tasks_${state.user.id}`);
      if (savedTasks) {
        setState((prev) => ({ ...prev, tasks: JSON.parse(savedTasks) }));
      }

      // Load Goals from LocalStorage
      const savedGoals = localStorage.getItem(`goals_${state.user.id}`);
      if (savedGoals) {
        setState((prev) => ({ ...prev, goals: JSON.parse(savedGoals) }));
      }

      // Load Sleep Schedule from LocalStorage
      const savedSleep = localStorage.getItem(`sleep_${state.user.id}`);
      if (savedSleep) {
        setState((prev) => ({
          ...prev,
          sleepSchedule: JSON.parse(savedSleep),
        }));
      }
    }
  }, [state.user]);

  useEffect(() => {
    localStorage.setItem("farloul_theme", state.theme);
    if (state.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [state.theme]);

  const setUser = (user: AppState["user"]) => {
    setState((prev) => ({ ...prev, user }));
    if (user) {
      localStorage.setItem("farloul_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("farloul_user");
    }
  };

  const addTask = async (taskData: Omit<Task, "id" | "isCompleted">) => {
    const newTask: Task = {
      ...taskData,
      id: Math.random().toString(36).substr(2, 9),
      isCompleted: false,
    };
    const updatedTasks = [...state.tasks, newTask];
    setState((prev) => ({ ...prev, tasks: updatedTasks }));
    if (state.user) {
      localStorage.setItem(
        `tasks_${state.user.id}`,
        JSON.stringify(updatedTasks),
      );
    }
    addNotification(`Nouvelle tâche: ${newTask.name}`);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    const updatedTasks = state.tasks.map((t) =>
      t.id === id ? { ...t, ...updates } : t,
    );
    setState((prev) => ({ ...prev, tasks: updatedTasks }));
    if (state.user) {
      localStorage.setItem(
        `tasks_${state.user.id}`,
        JSON.stringify(updatedTasks),
      );
    }
  };

  const deleteTask = async (id: string) => {
    const updatedTasks = state.tasks.filter((t) => t.id !== id);
    setState((prev) => ({ ...prev, tasks: updatedTasks }));
    if (state.user) {
      localStorage.setItem(
        `tasks_${state.user.id}`,
        JSON.stringify(updatedTasks),
      );
    }
  };

  const toggleTaskCompletion = async (id: string) => {
    const updatedTasks = state.tasks.map((t) =>
      t.id === id
        ? {
            ...t,
            isCompleted: !t.isCompleted,
            completedAt: !t.isCompleted ? new Date().toISOString() : undefined,
          }
        : t,
    );
    setState((prev) => ({ ...prev, tasks: updatedTasks }));
    if (state.user) {
      localStorage.setItem(
        `tasks_${state.user.id}`,
        JSON.stringify(updatedTasks),
      );
    }
  };

  const addGoal = async (goalData: Omit<Goal, "id" | "createdAt">) => {
    const newGoal: Goal = {
      ...goalData,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    const updatedGoals = [...state.goals, newGoal];
    setState((prev) => ({ ...prev, goals: updatedGoals }));
    if (state.user) {
      localStorage.setItem(
        `goals_${state.user.id}`,
        JSON.stringify(updatedGoals),
      );
    }
    addNotification(`Nouvel objectif: ${newGoal.name}`);
  };

  const updateGoal = async (id: string, updates: Partial<Goal>) => {
    const updatedGoals = state.goals.map((g) =>
      g.id === id ? { ...g, ...updates } : g,
    );
    setState((prev) => ({ ...prev, goals: updatedGoals }));
    if (state.user) {
      localStorage.setItem(
        `goals_${state.user.id}`,
        JSON.stringify(updatedGoals),
      );
    }
  };

  const deleteGoal = async (id: string) => {
    const updatedGoals = state.goals.filter((g) => g.id !== id);
    setState((prev) => ({ ...prev, goals: updatedGoals }));
    if (state.user) {
      localStorage.setItem(
        `goals_${state.user.id}`,
        JSON.stringify(updatedGoals),
      );
    }
  };

  const setSleepSchedule = async (sleepSchedule: SleepSchedule) => {
    setState((prev) => ({ ...prev, sleepSchedule }));
    if (state.user) {
      localStorage.setItem(
        `sleep_${state.user.id}`,
        JSON.stringify(sleepSchedule),
      );
    }
  };

  const toggleTheme = () =>
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "light" ? "dark" : "light",
    }));

  const addNotification = (message: string) =>
    setState((prev) => ({
      ...prev,
      notifications: [message, ...prev.notifications].slice(0, 20),
    }));

  const logout = async () => {
    localStorage.removeItem("farloul_user");
    setState((prev) => ({
      ...prev,
      user: null,
      tasks: [],
      goals: [],
      sleepSchedule: null,
    }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        setUser,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskCompletion,
        addGoal,
        updateGoal,
        deleteGoal,
        setSleepSchedule,
        toggleTheme,
        addNotification,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within an AppProvider");
  return context;
}
