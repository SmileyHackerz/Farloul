import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Search,
  Clock,
  Calendar as CalendarIcon,
  CheckCircle2,
  Trash2,
  X,
  AlertCircle,
  Repeat,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Task, Category, RecurrenceType } from "../context/AppContext";
import {
  format,
  parseISO,
  differenceInSeconds,
  intervalToDuration,
} from "date-fns";
import { fr } from "date-fns/locale";

function Countdown({ targetDate }: { targetDate: string }) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const target = parseISO(targetDate);
      const diff = differenceInSeconds(target, now);

      if (diff <= 0) {
        setTimeLeft("Terminé");
        clearInterval(timer);
        return;
      }

      const duration = intervalToDuration({ start: now, end: target });
      const parts = [];
      if (duration.days) parts.push(`${duration.days}j`);
      if (duration.hours) parts.push(`${duration.hours}h`);
      if (duration.minutes) parts.push(`${duration.minutes}m`);
      parts.push(`${duration.seconds}s`);

      setTimeLeft(parts.join(" "));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return <span className="font-mono text-[10px] font-bold">{timeLeft}</span>;
}

export default function Tasks() {
  const { tasks, addTask, deleteTask, toggleTaskCompletion } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<Category | "All">("All");

  const [newTask, setNewTask] = useState({
    name: "",
    startDate: "",
    endDate: "",
    category: "Travail" as Category,
    isRecurring: false,
    recurrenceType: "daily" as RecurrenceType,
    recurrenceDays: [] as number[],
    recurrenceWeeks: 2,
  });

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "All" || t.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const { theme } = useApp();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTask(newTask);
    setIsModalOpen(false);
    setNewTask({
      name: "",
      startDate: "",
      endDate: "",
      category: "Travail",
      isRecurring: false,
      recurrenceType: "daily",
      recurrenceDays: [],
      recurrenceWeeks: 2,
    });
  };

  const toggleDay = (day: number) => {
    setNewTask((prev) => ({
      ...prev,
      recurrenceDays: prev.recurrenceDays.includes(day)
        ? prev.recurrenceDays.filter((d) => d !== day)
        : [...prev.recurrenceDays, day],
    }));
  };

  return (
    <div className="space-y-6 md:space-y-10 pb-10">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2
            style={{ color: theme === "dark" ? "#ffffff" : "#0f172a" }}
            className="text-2xl md:text-5xl font-bold text-slate-900 dark:!text-white tracking-tight"
          >
            Mes Tâches
          </h2>
          <p className="text-sm md:text-lg text-slate-500 dark:!text-white mt-2">
            Gérez vos priorités et suivez votre emploi du temps.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-3 bg-primary-600 hover:bg-primary-500 text-white font-bold px-6 py-4 rounded-2xl text-base transition-all shadow-xl shadow-primary-900/20"
        >
          <Plus className="w-5 h-5" />
          Ajouter une tâche
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:gap-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Rechercher une tâche..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 md:py-4 pl-12 md:pl-14 pr-6 text-sm md:text-base text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {["All", "Travail", "Etude", "Personnel"].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat as any)}
              className={`px-4 md:px-6 py-2 md:py-3 rounded-2xl text-xs md:text-sm font-bold whitespace-nowrap transition-all ${
                filterCategory === cat
                  ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20"
                  : "bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50"
              }`}
            >
              {cat === "All" ? "Tout" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 md:gap-8">
        <AnimatePresence>
          {filteredTasks.length === 0 ? (
            <div className="col-span-full py-8 md:py-12 text-center">
              <AlertCircle className="w-6 h-6 md:w-8 md:h-8 text-slate-400 mx-auto mb-2" />
              <h3 className="text-base md:text-lg font-bold text-slate-900 dark:!text-white">
                Aucune tâche
              </h3>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`
                  bg-white dark:bg-slate-900 p-3 md:p-4 rounded-xl md:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative
                  ${task.isCompleted ? "opacity-50 grayscale" : ""}
                `}
              >
                <div className="flex justify-between items-start mb-2 md:mb-3">
                  <span
                    className={`px-1.5 md:px-2 py-0.5 rounded-md text-[9px] md:text-[10px] font-bold uppercase tracking-wider ${
                      task.category === "Travail"
                        ? "bg-blue-500/10 text-blue-500"
                        : task.category === "Etude"
                          ? "bg-purple-500/10 text-purple-500"
                          : "bg-green-500/10 text-green-500"
                    }`}
                  >
                    {task.category}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => toggleTaskCompletion(task.id)}
                      className={`p-1 md:p-1.5 rounded-lg transition-colors ${task.isCompleted ? "bg-green-500 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-green-500"}`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-1 md:p-1.5 bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-red-500 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    </button>
                  </div>
                </div>

                <h4
                  className={`text-xs md:text-sm font-bold text-slate-900 dark:text-white mb-1.5 md:mb-2 truncate ${task.isCompleted ? "line-through" : ""}`}
                >
                  {task.name}
                </h4>

                <div className="space-y-1 text-[10px] md:text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <CalendarIcon className="w-3 h-3 md:w-3.5 md:h-3.5" />
                    <span>
                      {format(parseISO(task.startDate), "dd MMM", {
                        locale: fr,
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" />
                    <span>
                      {format(parseISO(task.startDate), "HH:mm")} -{" "}
                      {format(parseISO(task.endDate), "HH:mm")}
                    </span>
                  </div>
                </div>

                {!task.isCompleted && (
                  <div className="mt-3 md:mt-4 pt-2 md:pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-1 md:gap-1.5 text-primary-500">
                      <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" />
                      <Countdown targetDate={task.startDate} />
                    </div>
                    {task.isRecurring && (
                      <Repeat className="w-3 h-3 md:w-3.5 md:h-3.5 text-slate-400" />
                    )}
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h3
                  style={{ color: "#0f172a" }}
                  className="text-lg font-bold dark:text-white"
                >
                  Nouvelle Tâche
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-4 space-y-4 overflow-y-auto custom-scrollbar"
              >
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Nom
                  </label>
                  <input
                    style={{ color: "#0f172a" }}
                    required
                    value={newTask.name}
                    onChange={(e) =>
                      setNewTask({ ...newTask, name: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Ex: Réunion"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Début
                    </label>
                    <input
                      style={{ color: "#0f172a" }}
                      required
                      type="datetime-local"
                      value={newTask.startDate}
                      onChange={(e) =>
                        setNewTask({ ...newTask, startDate: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 px-3 text-xs dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Limite
                    </label>
                    <input
                      style={{ color: "#0f172a" }}
                      required
                      type="datetime-local"
                      value={newTask.endDate}
                      onChange={(e) =>
                        setNewTask({ ...newTask, endDate: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2 px-3 text-xs dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Catégorie
                  </label>
                  <div className="flex gap-2">
                    {["Travail", "Etude", "Personnel"].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setNewTask({ ...newTask, category: cat as Category })
                        }
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          newTask.category === cat
                            ? "bg-primary-600 text-white"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Repeat className="w-4 h-4 text-primary-500" />
                      <span
                        style={{ color: "#0f172a" }}
                        className="text-xs font-bold dark:text-white"
                      >
                        Récurrence
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setNewTask({
                          ...newTask,
                          isRecurring: !newTask.isRecurring,
                        })
                      }
                      className={`w-10 h-5 rounded-full transition-colors relative ${newTask.isRecurring ? "bg-primary-600" : "bg-slate-300 dark:bg-slate-600"}`}
                    >
                      <div
                        className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${newTask.isRecurring ? "translate-x-5.5" : "translate-x-0.5"}`}
                      />
                    </button>
                  </div>

                  {newTask.isRecurring && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700"
                    >
                      <div className="flex gap-2">
                        {(
                          ["daily", "custom_days", "weekly"] as RecurrenceType[]
                        ).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() =>
                              setNewTask({ ...newTask, recurrenceType: type })
                            }
                            className={`flex-1 py-1 rounded-md text-[10px] font-bold transition-all ${
                              newTask.recurrenceType === type
                                ? "bg-primary-500 text-white"
                                : "bg-white dark:bg-slate-700 text-slate-500"
                            }`}
                          >
                            {type === "daily"
                              ? "Chaque jour"
                              : type === "weekly"
                                ? "Hebdo"
                                : "Jours précis"}
                          </button>
                        ))}
                      </div>

                      {newTask.recurrenceType === "custom_days" && (
                        <div className="flex justify-between gap-1">
                          {["L", "M", "M", "J", "V", "S", "D"].map(
                            (day, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => toggleDay(idx)}
                                className={`w-7 h-7 rounded-full text-[10px] font-bold transition-all ${
                                  newTask.recurrenceDays.includes(idx)
                                    ? "bg-primary-500 text-white"
                                    : "bg-white dark:bg-slate-700 text-slate-500"
                                }`}
                              >
                                {day}
                              </button>
                            ),
                          )}
                        </div>
                      )}

                      {newTask.recurrenceType === "weekly" && (
                        <div className="flex gap-2">
                          {[2, 3, 4].map((weeks) => (
                            <button
                              key={weeks}
                              type="button"
                              onClick={() =>
                                setNewTask({
                                  ...newTask,
                                  recurrenceWeeks: weeks,
                                })
                              }
                              className={`flex-1 py-1 rounded-md text-[10px] font-bold transition-all ${
                                newTask.recurrenceWeeks === weeks
                                  ? "bg-primary-500 text-white"
                                  : "bg-white dark:bg-slate-700 text-slate-500"
                              }`}
                            >
                              {weeks} semaines
                            </button>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary-900/20"
                >
                  Enregistrer
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
