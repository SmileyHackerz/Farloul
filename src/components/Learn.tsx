import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Quote, Play, Square, RotateCcw, Coffee, Zap } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
const quotes = [
  "La discipline est le pont entre les objectifs et l'accomplissement.",
  "Le succès n'est pas final, l'échec n'est pas fatal : c'est le courage de continuer qui compte.",
  "Ne vous arrêtez pas quand vous êtes fatigué. Arrêtez-vous quand vous avez fini.",
  "La motivation vous fait démarrer, la discipline vous fait continuer.",
  "Votre avenir est créé par ce que vous faites aujourd'hui, pas demain.",
];

export default function Learn() {
  const [quote, setQuote] = useState(quotes[0]);
  const [sessions, setSessions] = useState(4);
  const [currentSession, setCurrentSession] = useState(1);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  useEffect(() => {
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  useEffect(() => {
    let interval: any;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    } else if (timeLeft === 0) {
      if (!isBreak) {
        if (currentSession < sessions) {
          setIsBreak(true);
          setTimeLeft(5 * 60);
        } else {
          setIsActive(false);
          alert("Session Pomodoro terminée ! Bien joué !");
        }
      } else {
        setIsBreak(false);
        setCurrentSession((s) => s + 1);
        setTimeLeft(25 * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, isBreak, currentSession, sessions]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setCurrentSession(1);
    setTimeLeft(25 * 60);
  };

  return (
    <div className="space-y-4 md:space-y-8">
      {/* Quote Section */}
      <div className="bg-primary-600 p-4 md:p-8 rounded-2xl md:rounded-3xl text-white relative overflow-hidden shadow-lg shadow-primary-900/20">
        <Quote className="absolute top-2 left-2 md:top-4 md:left-4 w-8 h-8 md:w-12 md:h-12 opacity-20" />
        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <p className="text-base md:text-2xl font-serif italic mb-2 md:mb-4">
            "{quote}"
          </p>
          <div className="w-8 md:w-12 h-1 bg-white/30 mx-auto rounded-full" />
        </div>
        <div className="absolute -bottom-8 -right-8 md:-bottom-12 md:-right-12 w-32 h-32 md:w-48 md:h-48 bg-white/10 rounded-full blur-3xl" />
      </div>

      {/* Pomodoro Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
        <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="mb-4 md:mb-6">
            <h3 className="text-base md:text-xl font-bold text-slate-900 dark:text-white mb-1 md:mb-2">
              Session Pomodoro
            </h3>
            <p className="text-[10px] md:text-sm text-slate-500 dark:text-slate-400">
              Restez concentré pendant 25 minutes.
            </p>
          </div>

          <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center mb-4 md:mb-8">
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="50%"
                cy="50%"
                r="45%"
                className="stroke-slate-100 dark:stroke-slate-800 fill-none"
                strokeWidth="8"
              />
              <motion.circle
                cx="50%"
                cy="50%"
                r="45%"
                className="stroke-primary-500 fill-none"
                strokeWidth="8"
                strokeLinecap="round"
                initial={{ pathLength: 1 }}
                animate={{
                  pathLength: timeLeft / (isBreak ? 5 * 60 : 25 * 60),
                }}
                transition={{ duration: 1, ease: "linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-3xl md:text-5xl font-mono font-bold text-slate-900 dark:text-white">
                {formatTime(timeLeft)}
              </div>
              <div className="text-[10px] md:text-sm font-bold text-primary-500 uppercase tracking-widest mt-1 md:mt-2">
                {isBreak ? "Pause" : "Travail"}
              </div>
            </div>
          </div>

          <div className="flex gap-3 md:gap-4">
            <button
              onClick={toggleTimer}
              className={`p-3 md:p-4 rounded-xl md:rounded-2xl transition-all ${isActive ? "bg-slate-100 dark:bg-slate-800 text-slate-500" : "bg-primary-600 text-white shadow-lg shadow-primary-900/20"}`}
            >
              {isActive ? (
                <Square className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Play className="w-5 h-5 md:w-6 md:h-6 fill-current" />
              )}
            </button>
            <button
              onClick={resetTimer}
              className="p-3 md:p-4 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl md:rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            >
              <RotateCcw className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          </div>
        </div>

        <div className="space-y-4 md:space-y-6">
          <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h4 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 md:mb-6">
              Configuration
            </h4>

            <div className="space-y-4 md:space-y-6">
              <div className="space-y-1 md:space-y-2">
                <label className="text-[9px] md:text-sm font-bold text-slate-400 uppercase tracking-wider">
                  Nombre de sessions
                </label>
                <div className="flex items-center gap-3 md:gap-4">
                  <input
                    type="range"
                    min="1"
                    max="8"
                    value={sessions}
                    onChange={(e) => setSessions(parseInt(e.target.value))}
                    className="flex-1 accent-primary-600"
                  />
                  <span className="text-lg md:text-2xl font-bold text-primary-500">
                    {sessions}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl md:rounded-2xl border border-slate-100 dark:border-slate-700/50">
                  <div className="flex items-center gap-1.5 md:gap-2 text-slate-500 mb-1 md:mb-2">
                    <Zap className="w-3 h-3 md:w-4 md:h-4" />
                    <span className="text-[9px] md:text-xs font-bold uppercase">
                      Focus
                    </span>
                  </div>
                  <div className="text-sm md:text-xl font-bold text-slate-900 dark:text-white">
                    25 min
                  </div>
                </div>
                <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl md:rounded-2xl border border-slate-100 dark:border-slate-700/50">
                  <div className="flex items-center gap-1.5 md:gap-2 text-slate-500 mb-1 md:mb-2">
                    <Coffee className="w-3 h-3 md:w-4 md:h-4" />
                    <span className="text-[9px] md:text-xs font-bold uppercase">
                      Pause
                    </span>
                  </div>
                  <div className="text-sm md:text-xl font-bold text-slate-900 dark:text-white">
                    5 min
                  </div>
                </div>
              </div>

              <div className="p-3 md:p-4 bg-primary-500/5 border border-primary-500/20 rounded-xl md:rounded-2xl">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] md:text-sm font-medium text-slate-700 dark:text-white">
                    Progression
                  </span>
                  <span className="text-[10px] md:text-sm font-bold text-primary-500">
                    {currentSession} / {sessions}
                  </span>
                </div>
                <div className="w-full h-1.5 md:h-2 bg-slate-100 dark:bg-slate-800 rounded-full mt-2 md:mt-3 overflow-hidden">
                  <div
                    className="h-full bg-primary-500 transition-all"
                    style={{ width: `${(currentSession / sessions) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
