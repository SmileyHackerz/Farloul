import { useState } from "react";
import { motion } from "motion/react";
import { Moon, Sun, Bell, CheckCircle2, Clock } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function SleepSchedule() {
  const { sleepSchedule, setSleepSchedule, user } = useApp();
  const [bedtime, setBedtime] = useState(sleepSchedule?.bedtime || "22:30");
  const [wakeupTime, setWakeupTime] = useState(
    sleepSchedule?.wakeupTime || "06:30",
  );
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    setSleepSchedule({
      bedtime,
      wakeupTime,
      isActive: true,
    });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-4 md:space-y-8">
      {/* Quote Section */}
      <div className="bg-slate-900 p-4 md:p-8 rounded-2xl md:rounded-3xl border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 text-center">
          <p className="text-sm md:text-xl font-serif italic text-slate-300">
            "Ton corps est une machine : le sommeil est son carburant. Pas de
            sommeil, pas de performance."
          </p>
        </div>
        <div className="absolute top-0 right-0 p-2 md:p-4 opacity-10">
          <Moon className="w-16 h-16 md:w-24 md:h-24 text-primary-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
        {/* Configuration Card */}
        <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-base md:text-xl font-bold text-slate-900 dark:text-white mb-4 md:mb-8">
            Définir votre cycle
          </h3>

          <div className="space-y-4 md:space-y-8">
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="p-1.5 md:p-2 bg-indigo-500/10 rounded-lg">
                    <Moon className="w-4 h-4 md:w-5 md:h-5 text-indigo-500" />
                  </div>
                  <span className="text-xs md:text-base font-bold text-slate-700 dark:text-white">
                    Heure de coucher
                  </span>
                </div>
                <input
                  type="time"
                  value={bedtime}
                  onChange={(e) => setBedtime(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg md:rounded-xl px-2 md:px-4 py-1.5 md:py-2 text-xs md:text-base font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="p-1.5 md:p-2 bg-orange-500/10 rounded-lg">
                    <Sun className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
                  </div>
                  <span className="text-xs md:text-base font-bold text-slate-700 dark:text-white">
                    Heure de réveil
                  </span>
                </div>
                <input
                  type="time"
                  value={wakeupTime}
                  onChange={(e) => setWakeupTime(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg md:rounded-xl px-2 md:px-4 py-1.5 md:py-2 text-xs md:text-base font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <button
              onClick={handleSave}
              className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-3 md:py-4 rounded-xl transition-all shadow-lg shadow-primary-900/20 flex items-center justify-center gap-2 text-sm md:text-base"
            >
              Définir mon Sleep Schedule
            </button>

            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-center gap-2 text-green-500 font-bold text-xs md:text-sm"
              >
                <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
                Heures définies avec succès
              </motion.div>
            )}
          </div>
        </div>

        {/* Info Card */}
        <div className="space-y-4 md:space-y-6">
          <div className="bg-white dark:bg-slate-900 p-4 md:p-8 rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h4 className="text-sm md:text-lg font-bold text-slate-900 dark:text-white mb-4 md:mb-6">
              Rappels automatiques
            </h4>
            <div className="space-y-3 md:space-y-4">
              <div className="flex gap-3 md:gap-4 p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl md:rounded-2xl">
                <div className="p-1.5 md:p-2 bg-primary-500/10 rounded-lg h-fit">
                  <Bell className="w-4 h-4 md:w-5 md:h-5 text-primary-500" />
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white text-[10px] md:text-sm">
                    15 min avant le coucher
                  </p>
                  <p className="text-[9px] md:text-xs text-slate-500 mt-0.5 md:mt-1">
                    "{user?.fullName} dangua wara teuddi dans 15 min prépare toi
                    !"
                  </p>
                </div>
              </div>
              <div className="flex gap-3 md:gap-4 p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl md:rounded-2xl">
                <div className="p-1.5 md:p-2 bg-indigo-500/10 rounded-lg h-fit">
                  <Moon className="w-4 h-4 md:w-5 md:h-5 text-indigo-500" />
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white text-[10px] md:text-sm">
                    Heure du coucher
                  </p>
                  <p className="text-[9px] md:text-xs text-slate-500 mt-0.5 md:mt-1">
                    "{user?.fullName} demal teudi !"
                  </p>
                </div>
              </div>
              <div className="flex gap-3 md:gap-4 p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl md:rounded-2xl">
                <div className="p-1.5 md:p-2 bg-orange-500/10 rounded-lg h-fit">
                  <Sun className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white text-[10px] md:text-sm">
                    Heure du réveil
                  </p>
                  <p className="text-[9px] md:text-xs text-slate-500 mt-0.5 md:mt-1">
                    "{user?.fullName} sa heurou yewou diottna!"
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 md:p-6 bg-primary-600 rounded-2xl md:rounded-3xl text-white">
            <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-4">
              <Clock className="w-5 h-5 md:w-6 md:h-6" />
              <h4 className="font-bold text-sm md:text-base">
                Conseil de discipline
              </h4>
            </div>
            <p className="text-[10px] md:text-sm opacity-90 leading-relaxed">
              La régularité est plus importante que la durée. Essayez de vous
              coucher et de vous réveiller aux mêmes heures chaque jour, même le
              week-end.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
