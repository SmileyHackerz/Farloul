import { useState } from "react";
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
  parseISO,
  getHours,
  getMinutes,
  isAfter,
  isBefore,
  startOfDay,
} from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Task } from "../context/AppContext";

export default function Schedule() {
  const { tasks, sleepSchedule } = useApp();
  const [currentWeekStart, setCurrentWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );

  const hours = Array.from({ length: 24 }, (_, i) => i); // 00:00 to 23:00
  const weekDays = Array.from({ length: 7 }, (_, i) =>
    addDays(currentWeekStart, i),
  );

  const nextWeek = () => setCurrentWeekStart(addWeeks(currentWeekStart, 1));
  const prevWeek = () => {
    const prev = subWeeks(currentWeekStart, 1);
    if (
      isAfter(prev, subWeeks(startOfWeek(new Date(), { weekStartsOn: 1 }), 1))
    ) {
      setCurrentWeekStart(prev);
    }
  };

  const getTasksForDayAndHour = (day: Date, hour: number) => {
    return tasks.filter((task) => {
      const start = parseISO(task.startDate);
      const end = parseISO(task.endDate);
      return isSameDay(start, day) && getHours(start) === hour;
    });
  };
  const { theme } = useApp();
  const isSleepTime = (day: Date, hour: number) => {
    if (!sleepSchedule) return false;
    const [bedH] = sleepSchedule.bedtime.split(":").map(Number);
    const [wakeH] = sleepSchedule.wakeupTime.split(":").map(Number);

    // Simple logic: if bedtime > wakeup (overnight), or bedtime < wakeup (same day)
    if (bedH > wakeH) {
      return hour >= bedH || hour < wakeH;
    } else {
      return hour >= bedH && hour < wakeH;
    }
  };

  return (
    <div className="space-y-6 md:space-y-10 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2
            style={{ color: theme === "dark" ? "#ffffff" : "#0f172a" }}
            className="text-2xl md:text-5xl font-bold text-slate-900 dark:!text-white tracking-tight"
          >
            Emploi du temps
          </h2>
          <p className="text-sm md:text-lg text-slate-500 dark:!text-white mt-2">
            Visualisez votre semaine en un coup d'œil et optimisez votre temps.
          </p>
        </div>
        <div className="flex items-center justify-between md:justify-end gap-3 md:gap-6 bg-white dark:bg-slate-900 p-2 md:p-3 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg">
          <button
            onClick={prevWeek}
            className="p-2 md:p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl md:rounded-2xl text-slate-500 dark:text-slate-400 transition-all"
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <span className="text-xs md:text-lg font-bold text-slate-700 dark:text-white min-w-[150px] md:min-w-[250px] text-center">
            {format(currentWeekStart, "dd MMM", { locale: fr })} -{" "}
            {format(addDays(currentWeekStart, 6), "dd MMM yyyy", {
              locale: fr,
            })}
          </span>
          <button
            onClick={nextWeek}
            className="p-2 md:p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl md:rounded-2xl text-slate-500 dark:text-slate-400 transition-all"
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl md:rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto custom-scrollbar">
        <div className="min-w-[800px] md:min-w-[1200px]">
          {/* Header */}
          <div className="grid grid-cols-8 border-b border-slate-100 dark:border-slate-800">
            <div className="p-4 md:p-8 border-r border-slate-100 dark:border-slate-800 flex items-center justify-center">
              <Clock className="w-5 h-5 md:w-8 md:h-8 text-slate-400" />
            </div>
            {weekDays.map((day) => (
              <div
                key={day.toString()}
                className={`p-4 md:p-8 text-center border-r border-slate-100 dark:border-slate-800 last:border-r-0 ${isSameDay(day, new Date()) ? "bg-primary-500/5" : ""}`}
              >
                <p className="text-[10px] md:text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">
                  {format(day, "EEE", { locale: fr })}
                </p>
                <p
                  className={`text-lg md:text-3xl font-bold ${isSameDay(day, new Date()) ? "text-primary-500" : "text-slate-700 dark:text-white"}`}
                >
                  {format(day, "dd")}
                </p>
              </div>
            ))}
          </div>

          {/* Grid */}
          <div className="relative">
            {hours.map((hour) => (
              <div
                key={hour}
                className="grid grid-cols-8 border-b border-slate-100 dark:border-slate-800 last:border-b-0"
              >
                <div className="p-4 md:p-8 border-r border-slate-100 dark:border-slate-800 text-center text-xs md:text-sm font-bold text-slate-400">
                  {hour.toString().padStart(2, "0")}:00
                </div>
                {weekDays.map((day) => {
                  const dayTasks = getTasksForDayAndHour(day, hour);
                  const sleeping = isSleepTime(day, hour);

                  return (
                    <div
                      key={day.toString() + hour}
                      className={`p-2 border-r border-slate-100 dark:border-slate-800 last:border-r-0 min-h-[80px] md:min-h-[120px] relative transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/20
                        ${sleeping ? "bg-slate-100/50 dark:bg-slate-800/50 pointer-events-none" : ""}
                        ${isSameDay(day, new Date()) ? "bg-primary-500/[0.02]" : ""}
                      `}
                    >
                      {sleeping && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                          <Moon className="w-6 h-6 md:w-10 md:h-10 text-slate-400" />
                        </div>
                      )}

                      {dayTasks.map((task) => (
                        <div
                          key={task.id}
                          className={`
                            p-2 md:p-3 rounded-xl md:rounded-2xl text-[10px] md:text-sm font-bold mb-2 shadow-md transition-all cursor-pointer hover:scale-[1.02]
                            ${
                              task.isCompleted
                                ? "bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700 opacity-50"
                                : task.category === "Travail"
                                  ? "bg-blue-500 text-white"
                                  : task.category === "Etude"
                                    ? "bg-purple-500 text-white"
                                    : "bg-green-500 text-white"
                            }
                          `}
                        >
                          <p className="truncate">{task.name}</p>
                          <p className="opacity-80 text-[8px] md:text-[10px]">
                            {format(parseISO(task.startDate), "HH:mm")}
                          </p>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Moon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}
