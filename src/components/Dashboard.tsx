import { format, isToday, isAfter, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  TrendingUp,
  Target,
  ArrowUpRight,
  Flame,
  Moon,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { motion } from "motion/react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { name: "Lun", value: 40 },
  { name: "Mar", value: 30 },
  { name: "Mer", value: 65 },
  { name: "Jeu", value: 45 },
  { name: "Ven", value: 80 },
  { name: "Sam", value: 55 },
  { name: "Dim", value: 90 },
];

export default function Dashboard() {
  const { tasks, goals, sleepSchedule } = useApp();

  const todayTasks = tasks.filter((t) => isToday(parseISO(t.startDate)));
  const completedToday = todayTasks.filter((t) => t.isCompleted).length;
  const completionRate =
    todayTasks.length > 0
      ? Math.round((completedToday / todayTasks.length) * 100)
      : 0;

  const nextTask = tasks
    .filter((t) => !t.isCompleted && isAfter(parseISO(t.startDate), new Date()))
    .sort(
      (a, b) =>
        parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime(),
    )[0];

  const priorityTask =
    todayTasks.find((t) => t.category === "Travail" && !t.isCompleted) ||
    todayTasks[0];

  return (
    <div className="space-y-6 md:space-y-8 pb-8">
      {/* Section 1: Résumé du jour */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8">
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3 md:mb-6">
            <div>
              <h3 className="text-base md:text-xl font-bold text-slate-900 dark:text-slate-50">
                Résumé du jour
              </h3>
              <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 text-[10px] md:text-xs">
                <CalendarIcon className="w-3 h-3 md:w-3.5 md:h-3.5" />
                {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
              </p>
            </div>
            <div className="p-1.5 md:p-2 bg-primary-500/10 rounded-lg md:rounded-xl">
              <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-primary-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="p-4 md:p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 md:p-2 bg-green-500/10 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-green-500" />
                </div>
                <span className="text-xs md:text-sm font-bold text-slate-700 dark:text-slate-200">
                  À faire
                </span>
              </div>
              <div className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-slate-50">
                {todayTasks.length - completedToday}
              </div>
              <p className="text-[10px] md:text-xs text-slate-500 mt-1">
                Sur {todayTasks.length} tâches aujourd'hui
              </p>
            </div>

            <div className="p-4 md:p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 md:p-2 bg-blue-500/10 rounded-lg">
                  <Clock className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
                </div>
                <span className="text-xs md:text-sm font-bold text-slate-700 dark:text-slate-200">
                  Prochaine étape
                </span>
              </div>
              <div className="text-sm md:text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                {nextTask ? nextTask.name : "Temps libre"}
              </div>
              <p className="text-[10px] md:text-xs text-slate-500 mt-1">
                {nextTask
                  ? `À ${format(parseISO(nextTask.startDate), "HH:mm")}`
                  : "Profitez de votre pause"}
              </p>
            </div>

            <div className="p-4 md:p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 md:p-2 bg-purple-500/10 rounded-lg">
                  <Target className="w-4 h-4 md:w-5 md:h-5 text-purple-500" />
                </div>
                <span className="text-xs md:text-sm font-bold text-slate-700 dark:text-slate-200">
                  Objectifs
                </span>
              </div>
              <div className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-slate-50">
                {goals.length}
              </div>
              <p className="text-[10px] md:text-xs text-slate-500 mt-1">
                Ambitions actives
              </p>
            </div>

            <div className="p-4 md:p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 md:p-2 bg-orange-500/10 rounded-lg">
                  <Moon className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
                </div>
                <span className="text-xs md:text-sm font-bold text-slate-700 dark:text-slate-200">
                  Sommeil
                </span>
              </div>
              <div className="text-sm md:text-lg font-bold text-slate-900 dark:text-slate-50">
                {sleepSchedule?.isActive
                  ? `${sleepSchedule.bedtime}`
                  : "Non défini"}
              </div>
              <p className="text-[10px] md:text-xs text-slate-500 mt-1">
                Heure de coucher prévue
              </p>
            </div>
          </div>

          {priorityTask && (
            <div className="mt-3 md:mt-4 p-3 md:p-4 bg-primary-600 rounded-lg md:rounded-xl text-white relative overflow-hidden group">
              <div className="relative z-10">
                <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider opacity-80">
                  Priorité
                </span>
                <h4 className="text-sm md:text-base font-bold mt-0.5 truncate">
                  {priorityTask.name}
                </h4>
                <div className="flex items-center gap-2 md:gap-3 mt-1.5 md:mt-2 text-[9px] md:text-[10px]">
                  <span className="flex items-center gap-1 opacity-90">
                    <Clock className="w-2.5 h-2.5 md:w-3 md:h-3" />
                    {format(parseISO(priorityTask.startDate), "HH:mm")}
                  </span>
                  <span className="px-1 py-0.5 bg-white/20 rounded backdrop-blur-sm">
                    {priorityTask.category}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="absolute top-2 right-2 md:top-3 md:right-3 w-5 h-5 md:w-6 md:h-6 opacity-20 group-hover:opacity-40 transition-opacity" />
            </div>
          )}
        </div>

        {/* Section 2: Aperçu de productivité */}
        <div className="bg-white dark:bg-slate-900 p-6 md:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
          <h3 className="text-base md:text-xl font-bold text-slate-900 dark:text-slate-50 mb-4 md:mb-6">
            Productivité
          </h3>

          <div className="flex items-center justify-between mb-4 md:mb-8">
            <div className="space-y-1">
              <div className="text-3xl md:text-5xl font-bold text-primary-500">
                {completionRate}%
              </div>
              <p className="text-xs md:text-sm text-slate-500">Complétion</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-orange-500/10 text-orange-500 rounded-full text-xs md:text-sm font-bold">
              <Flame className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>7 Jours</span>
            </div>
          </div>

          <div className="flex-1 min-h-[200px] md:min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#334155"
                  opacity={0.1}
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "10px",
                  }}
                  itemStyle={{ color: "#0ea5e9" }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorValue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      {/* Section 3: Objectifs */}
      <div className="bg-white dark:bg-slate-900 p-6 md:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-10">
          <div className="p-2 md:p-3 bg-purple-500/10 rounded-xl md:rounded-2xl">
            <Target className="w-5 h-5 md:w-7 md:h-7 text-purple-500" />
          </div>
          <h3 className="text-lg md:text-2xl font-bold text-slate-900 dark:text-slate-50">
            Objectifs Principaux
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
          {goals.length === 0 ? (
            <div className="col-span-full py-4 text-center text-slate-500 text-xs">
              Aucun objectif en cours.
            </div>
          ) : (
            goals.slice(0, 2).map((goal) => {
              const completed = goal.subGoals.filter(
                (sg) => sg.isCompleted,
              ).length;
              const progress =
                goal.subGoals.length > 0
                  ? Math.round((completed / goal.subGoals.length) * 100)
                  : 0;

              return (
                <div
                  key={goal.id}
                  className="space-y-3 md:space-y-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-100 truncate max-w-[150px] md:max-w-[200px]">
                        {goal.name}
                      </h4>
                      <p className="text-[9px] md:text-[10px] text-slate-500">
                        Deadline :{" "}
                        {format(parseISO(goal.deadline), "dd MMM yyyy", {
                          locale: fr,
                        })}
                      </p>
                    </div>
                    <div className="text-lg md:text-xl font-bold text-primary-500">
                      {progress}%
                    </div>
                  </div>

                  <div className="w-full h-2 md:h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full"
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
