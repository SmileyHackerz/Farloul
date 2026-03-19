import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  BookOpen,
  Moon,
  LogOut,
  Bell,
  Settings,
  Sun,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Target,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { supabase } from "@/lib/supabaseClient";
import Dashboard from "./Dashboard";
import Tasks from "./Tasks";
import Goals from "./Goals";
import Schedule from "./Schedule";
import Learn from "./Learn";
import SleepSchedule from "./SleepSchedule";

export default function MainLayout() {
  const { user, theme, toggleTheme, logout } = useApp();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const menuItems = [
    { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
    { id: "tasks", label: "Tâches", icon: CheckSquare },
    { id: "goals", label: "Objectifs", icon: Target },
    { id: "schedule", label: "Emploi du temps", icon: Calendar },
    { id: "learn", label: "Apprendre", icon: BookOpen },
    { id: "sleep", label: "Sleep Schedule", icon: Moon },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "tasks":
        return <Tasks />;
      case "goals":
        return <Goals />;
      case "schedule":
        return <Schedule />;
      case "learn":
        return <Learn />;
      case "sleep":
        return <SleepSchedule />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div
      className={`h-screen flex overflow-hidden ${theme === "dark" ? "dark bg-slate-950" : "bg-slate-50"}`}
    >
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          fixed inset-y-0 left-0 z-50 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out
          ${isSidebarOpen ? "translate-x-0 w-[260px]" : "-translate-x-full lg:translate-x-0 lg:w-20"}
          ${isHovered ? "lg:w-64" : ""}
        `}
      >
        <div className="h-full flex flex-col overflow-hidden">
          <div className="p-4 md:p-6 flex items-center gap-3">
            <div className="min-w-[32px] w-8 h-8 md:w-10 md:h-10 bg-primary-600 rounded-lg md:rounded-xl flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <span
              className={`text-lg md:text-xl font-bold text-slate-900 dark:text-white transition-opacity duration-300 ${isHovered || isSidebarOpen ? "opacity-100" : "lg:opacity-0"}`}
            >
              Farloul
            </span>
          </div>

          <nav className="flex-1 px-2 md:px-3 space-y-1 md:space-y-2 mt-2 md:mt-4">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 md:py-3 rounded-lg md:rounded-xl transition-all relative group
                  ${
                    activeTab === item.id
                      ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20"
                      : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }
                `}
              >
                <item.icon className="min-w-[20px] w-5 h-5 md:w-6 md:h-6" />
                <span
                  className={`font-medium whitespace-nowrap text-sm md:text-base transition-opacity duration-300 ${isHovered || isSidebarOpen ? "opacity-100" : "lg:opacity-0"}`}
                >
                  {item.label}
                </span>
                {!isHovered && !isSidebarOpen && (
                  <div className="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    {item.label}
                  </div>
                )}
              </button>
            ))}
          </nav>

          <div className="p-2 md:p-3 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2.5 md:py-3 rounded-lg md:rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all font-medium text-sm md:text-base"
            >
              <LogOut className="min-w-[20px] w-5 h-5 md:w-6 md:h-6" />
              <span
                className={`transition-opacity duration-300 ${isHovered || isSidebarOpen ? "opacity-100" : "lg:opacity-0"}`}
              >
                Déconnexion
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`flex-1 flex flex-col min-w-0 overflow-hidden transition-all duration-300 lg:ml-20 ${isHovered ? "lg:ml-64" : ""}`}
      >
        {/* Header */}
        <header className="h-14 md:h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3 md:gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-1.5 text-slate-500"
            >
              <Menu className="w-5 h-5 md:w-6 md:h-6" />
            </button>
            <h2 className="text-xs md:text-lg font-semibold text-slate-900 dark:text-white truncate max-w-[120px] md:max-w-none">
              Salut,{" "}
              <span className="text-primary-500">
                {user?.fullName.split(" ")[0]}
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-1.5 md:gap-4">
            <button className="p-2 md:p-2.5 rounded-lg md:rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all relative">
              <Bell className="w-4 h-4 md:w-5 md:h-5" />
              <span className="absolute top-1.5 right-1.5 md:top-2 md:right-2 w-1.5 h-1.5 md:w-2 md:h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900" />
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 md:p-2.5 rounded-lg md:rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 md:w-5 md:h-5" />
              ) : (
                <Moon className="w-4 h-4 md:w-5 md:h-5" />
              )}
            </button>
            <button className="p-2 md:p-2.5 rounded-lg md:rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
              <Settings className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
