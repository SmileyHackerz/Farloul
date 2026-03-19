import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Target,
  Plus,
  Calendar,
  Clock,
  ChevronRight,
  CheckCircle2,
  Circle,
  Trash2,
  AlertCircle,
  X,
  ChevronDown,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Goal, SubGoal } from "../context/AppContext";
import { format, differenceInDays, parseISO, isAfter } from "date-fns";
import { fr } from "date-fns/locale";

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: "",
    deadline: "",
    subGoals: [] as { name: string; isCompleted: boolean }[],
  });
  const [newSubGoalName, setNewSubGoalName] = useState("");

  const handleAddGoal = async (e: FormEvent) => {
    e.preventDefault();
    if (!newGoal.name || !newGoal.deadline) return;

    await addGoal({
      name: newGoal.name,
      deadline: newGoal.deadline,
      subGoals: newGoal.subGoals.map((sg, index) => ({
        ...sg,
        id: Date.now().toString() + index,
      })),
    });

    setIsModalOpen(false);
    setNewGoal({ name: "", deadline: "", subGoals: [] });
  };

  const addSubGoalToNew = () => {
    if (!newSubGoalName.trim()) return;
    setNewGoal((prev) => ({
      ...prev,
      subGoals: [
        ...prev.subGoals,
        { name: newSubGoalName, isCompleted: false },
      ],
    }));
    setNewSubGoalName("");
  };

  const removeSubGoalFromNew = (index: number) => {
    setNewGoal((prev) => ({
      ...prev,
      subGoals: prev.subGoals.filter((_, i) => i !== index),
    }));
  };

  const toggleSubGoal = async (goal: Goal, subGoalId: string) => {
    const updatedSubGoals = goal.subGoals.map((sg) =>
      sg.id === subGoalId ? { ...sg, isCompleted: !sg.isCompleted } : sg,
    );
    await updateGoal(goal.id, { subGoals: updatedSubGoals });
  };

  const calculateProgress = (goal: Goal) => {
    if (goal.subGoals.length === 0) return 0;
    const completed = goal.subGoals.filter((sg) => sg.isCompleted).length;
    return Math.round((completed / goal.subGoals.length) * 100);
  };

  const { theme } = useApp();

  const getCountdown = (deadline: string) => {
    const days = differenceInDays(parseISO(deadline), new Date());
    if (days < 0) return "Terminé";
    if (days === 0) return "Aujourd'hui";
    return `${days} jours restants`;
  };

  return (
    <div className="space-y-8 md:space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2
            style={{ color: theme === "dark" ? "#ffffff" : "#0f172a" }}
            className="text-2xl md:text-5xl font-bold text-slate-900 dark:!text-white tracking-tight"
          >
            Mes Objectifs
          </h2>
          <p className="text-sm md:text-lg text-slate-500 dark:!text-white mt-2">
            Définissez vos ambitions à long terme et suivez votre progression.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-3 px-6 py-4 bg-primary-600 text-white rounded-2xl hover:bg-primary-700 transition-all shadow-xl shadow-primary-900/20 font-bold text-base"
        >
          <Plus className="w-5 h-5" />
          Nouvel Objectif
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-8 md:gap-10">
        <AnimatePresence>
          {goals.length === 0 ? (
            <div className="col-span-full py-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
              <Target className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:!text-white">
                Aucun objectif défini
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Commencez par ajouter votre première ambition.
              </p>
            </div>
          ) : (
            goals.map((goal) => (
              <motion.div
                key={goal.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-primary-500 transition-colors">
                      {goal.name}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(parseISO(goal.deadline), "dd MMM yyyy", {
                          locale: fr,
                        })}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-primary-500">
                        <Clock className="w-3 h-3" />
                        {getCountdown(goal.deadline)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteGoal(goal.id)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Progression
                      </span>
                      <span className="text-xs font-bold text-primary-500">
                        {calculateProgress(goal)}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${calculateProgress(goal)}%` }}
                        className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Sous-objectifs
                    </p>
                    {goal.subGoals.map((sg) => (
                      <button
                        key={sg.id}
                        onClick={() => toggleSubGoal(goal, sg.id)}
                        className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all text-left group/item"
                      >
                        {sg.isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 group-hover/item:text-primary-400" />
                        )}
                        <span
                          className={`text-xs font-medium ${sg.isCompleted ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-300"}`}
                        >
                          {sg.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* New Goal Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[32px] overflow-hidden shadow-2xl border border-white/20"
            >
              <div className="p-6 md:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Nouvel Objectif
                  </h3>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>

                <form onSubmit={handleAddGoal} className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                        Nom de l'objectif
                      </label>
                      <input
                        style={{ color: "#0f172a" }}
                        type="text"
                        required
                        value={newGoal.name}
                        onChange={(e) =>
                          setNewGoal({ ...newGoal, name: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none transition-all dark:text-white"
                        placeholder="Ex: Apprendre le Japonais"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                        Date limite
                      </label>
                      <input
                        style={{ color: "#0f172a" }}
                        type="date"
                        required
                        value={newGoal.deadline}
                        onChange={(e) =>
                          setNewGoal({ ...newGoal, deadline: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none transition-all dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
                        Sous-objectifs
                      </label>
                      <div className="flex gap-2 mb-3">
                        <input
                          style={{ color: "#0f172a" }}
                          type="text"
                          value={newSubGoalName}
                          onChange={(e) => setNewSubGoalName(e.target.value)}
                          onKeyPress={(e) =>
                            e.key === "Enter" &&
                            (e.preventDefault(), addSubGoalToNew())
                          }
                          className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all dark:text-white text-sm"
                          placeholder="Ajouter une étape..."
                        />
                        <button
                          type="button"
                          onClick={addSubGoalToNew}
                          className="p-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                        {newGoal.subGoals.map((sg, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700"
                          >
                            <span className="text-xs text-slate-700 dark:text-slate-300">
                              {sg.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeSubGoalFromNew(index)}
                              className="text-slate-400 hover:text-red-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-900/20"
                  >
                    Créer l'objectif
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
