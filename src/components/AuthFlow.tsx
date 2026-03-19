import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Check,
  Phone,
  Mail,
  Lock,
  User,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "../context/AppContext";

export default function AuthFlow() {
  const [step, setStep] = useState(1);
  const [isLogin, setIsLogin] = useState(false);
  const { setUser } = useApp();

  // Form State
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", ""]);
  const [timer, setTimer] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!/^[a-zA-Z\s]+$/.test(formData.fullName)) {
      newErrors.fullName = "Le nom ne doit contenir que des lettres.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Format d'email invalide.";
    }

    if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(formData.password)) {
      newErrors.password =
        "Le mot de passe doit contenir des lettres et des chiffres.";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Les mots de passe ne correspondent pas.";
    }

    const cleanPhone = formData.phone.replace(/\D/g, "");
    if (cleanPhone.length < 9) {
      newErrors.phone = "Numéro de téléphone invalide.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = async () => {
    if (step === 2) {
      if (validateForm()) {
        setLoading(true);
        // Mock signup: always succeed
        setTimeout(() => {
          setStep(3);
          setTimer(30);
          setLoading(false);
        }, 1000);
      }
    } else {
      setStep(step + 1);
    }
  };

  const handlePrev = () => setStep(step - 1);

  const handleComplete = async () => {
    setLoading(true);
    // Mock OTP verification: always succeed with any code
    setTimeout(() => {
      const mockUser = {
        id: Math.random().toString(36).substr(2, 9),
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone.replace(/\D/g, ""),
        isLoggedIn: true,
      };
      setUser(mockUser);
      setLoading(false);
    }, 1000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const phone = (e.target as any).phone.value.replace(/\D/g, "");
    // Mock login: always succeed
    setTimeout(() => {
      const mockUser = {
        id: "mock-user-id",
        fullName: "Utilisateur Test",
        email: "test@example.com",
        phone: phone,
        isLoggedIn: true,
      };
      setUser(mockUser);
      setLoading(false);
    }, 1000);
  };

  if (isLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 md:p-8">
        <div className="w-full max-w-7xl bg-slate-900 rounded-[40px] overflow-hidden shadow-2xl flex flex-col md:flex-row min-h-[600px] md:min-h-[800px]">
          <div className="hidden md:block md:w-1/2 relative">
            <img
              src="https://wallpapers.com/images/high/focus-1600-x-900-background-20uwrqw14bevd23t.webp"
              alt="Focus"
              className="absolute inset-0 w-full h-full object-cover opacity-60"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
            <div className="absolute bottom-16 left-16 right-16">
              <h2 className="text-6xl font-bold text-white mb-6">Farloul</h2>
              <p className="text-xl text-slate-300 italic leading-relaxed">
                "Soko beugoul, doko am. Kon Farloul car la roue tourne et
                n'attend personne."
              </p>
            </div>
          </div>

          <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-center">
            <div className="mb-10">
              <h3 className="text-4xl font-bold text-white mb-3">
                Bon retour !
              </h3>
              <p className="text-slate-400 text-lg">
                Connectez-vous pour continuer votre progression.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Téléphone
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    name="phone"
                    type="tel"
                    className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-4 pl-12 pr-6 text-base text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    placeholder="+221 ..."
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-4 pl-12 pr-14 text-base text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {errors.login && (
                <p className="text-red-500 text-sm text-center font-medium">
                  {errors.login}
                </p>
              )}

              <button
                disabled={loading}
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-5 rounded-2xl transition-all shadow-xl shadow-primary-900/20 text-lg disabled:opacity-50 mt-4"
              >
                {loading ? "Connexion..." : "Se connecter"}
              </button>
            </form>

            <p className="mt-10 text-center text-slate-400 text-sm">
              Pas encore de compte ?{" "}
              <button
                onClick={() => setIsLogin(false)}
                className="text-primary-400 font-bold hover:underline"
              >
                Inscrivez-vous !
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-2 md:p-4">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-3xl text-center space-y-10 p-8"
          >
            <div className="inline-block p-6 bg-primary-500/10 rounded-[32px] mb-4 animate-float">
              <ShieldCheck className="w-20 h-20 md:w-32 md:h-32 text-primary-500" />
            </div>
            <h1 className="text-5xl md:text-8xl font-bold text-white tracking-tighter">
              Farloul
            </h1>
            <div className="space-y-6 text-lg md:text-2xl text-slate-300 leading-relaxed max-w-2xl mx-auto">
              <p>
                "Bienvenue dans un espace où chaque minute a un sens, où la
                discipline devient une habitude, et où les efforts quotidiens se
                transforment en succès durable."
              </p>
              <p className="font-bold text-slate-400 italic text-sm md:text-lg">
                Soko beugoul, doko am. <br />
                Kon Farloul car la roue tourne et n'attend personne.
              </p>
            </div>
            <button
              onClick={handleNext}
              className="group relative inline-flex items-center justify-center px-10 py-5 text-xl font-bold text-white transition-all duration-200 bg-primary-600 rounded-2xl hover:bg-primary-500 shadow-2xl shadow-primary-900/40"
            >
              Commencer l'aventure
              <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="w-full max-w-6xl bg-slate-900 rounded-[40px] overflow-hidden shadow-2xl flex flex-col md:flex-row min-h-[700px]"
          >
            <div className="hidden md:block md:w-2/5 relative">
              <img
                src="https://wallpapers.com/images/high/focus-1600-x-900-background-20uwrqw14bevd23t.webp"
                alt="Focus"
                className="absolute inset-0 w-full h-full object-cover opacity-40"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
              <div className="absolute bottom-12 left-12 right-12">
                <h2 className="text-4xl font-bold text-white mb-4">
                  Rejoignez-nous
                </h2>
                <p className="text-lg text-slate-300">
                  Transformez votre vie aujourd'hui avec Farloul.
                </p>
              </div>
            </div>

            <div className="w-full md:w-3/5 p-8 md:p-16 flex flex-col justify-center">
              <div className="flex justify-between items-center mb-8">
                <button
                  onClick={handlePrev}
                  className="p-2.5 hover:bg-slate-800 rounded-full transition-colors text-slate-400"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="flex gap-2">
                  <div className="w-10 h-1.5 bg-primary-500 rounded-full" />
                  <div className="w-10 h-1.5 bg-primary-500 rounded-full" />
                  <div className="w-10 h-1.5 bg-slate-700 rounded-full" />
                </div>
              </div>

              <h3 className="text-3xl font-bold text-white mb-8">
                Inscription
              </h3>

              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Nom Complet
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      className={`w-full bg-slate-800 border ${errors.fullName ? "border-red-500" : "border-slate-700"} rounded-2xl py-4 pl-12 pr-6 text-base text-white outline-none focus:ring-2 focus:ring-primary-500 transition-all`}
                      placeholder="Jean Dupont"
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-red-500 text-xs mt-1 font-medium">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className={`w-full bg-slate-800 border ${errors.email ? "border-red-500" : "border-slate-700"} rounded-2xl py-4 pl-12 pr-6 text-base text-white outline-none focus:ring-2 focus:ring-primary-500 transition-all`}
                      placeholder="jean@exemple.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1 font-medium">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Mot de passe
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        className={`w-full bg-slate-800 border ${errors.password ? "border-red-500" : "border-slate-700"} rounded-2xl py-4 pl-12 pr-12 text-base text-white outline-none focus:ring-2 focus:ring-primary-500 transition-all`}
                        placeholder="••••••••"
                      />
                      <button
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Confirmation
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            confirmPassword: e.target.value,
                          })
                        }
                        className={`w-full bg-slate-800 border ${errors.confirmPassword ? "border-red-500" : "border-slate-700"} rounded-2xl py-4 pl-12 pr-6 text-base text-white outline-none focus:ring-2 focus:ring-primary-500 transition-all`}
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Téléphone
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className={`w-full bg-slate-800 border ${errors.phone ? "border-red-500" : "border-slate-700"} rounded-2xl py-4 pl-12 pr-6 text-base text-white outline-none focus:ring-2 focus:ring-primary-500 transition-all`}
                      placeholder="+221 77 000 00 00"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-red-500 text-xs mt-1 font-medium">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              {errors.general && (
                <p className="text-red-500 text-sm text-center mt-4 font-medium">
                  {errors.general}
                </p>
              )}

              <button
                disabled={loading}
                onClick={handleNext}
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-5 rounded-2xl mt-8 transition-all shadow-xl shadow-primary-900/20 text-lg disabled:opacity-50"
              >
                {loading ? "Traitement..." : "Valider l'inscription"}
              </button>

              <p className="mt-8 text-center text-slate-400 text-sm">
                Déjà un compte ?{" "}
                <button
                  onClick={() => setIsLogin(true)}
                  className="text-primary-400 font-bold hover:underline"
                >
                  Connectez-vous !
                </button>
              </p>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full max-w-2xl bg-slate-900 p-12 md:p-20 rounded-[40px] shadow-2xl text-center relative"
          >
            <button
              onClick={handlePrev}
              className="absolute top-10 left-10 p-3 hover:bg-slate-800 rounded-full text-slate-400 transition-colors"
            >
              <ArrowLeft className="w-8 h-8" />
            </button>

            <div className="w-32 h-32 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-10">
              <ShieldCheck className="w-16 h-16 text-primary-500" />
            </div>

            <h3 className="text-4xl font-bold text-white mb-4">
              Vérification OTP
            </h3>
            <p className="text-slate-400 text-lg mb-12">
              Nous avons envoyé un code à 5 chiffres au <br />
              <span className="text-white font-bold text-xl">
                {formData.phone}
              </span>
            </p>

            <div className="flex justify-center gap-4 mb-12">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const newOtp = [...otp];
                    newOtp[idx] = e.target.value.replace(/\D/g, "");
                    setOtp(newOtp);
                    if (e.target.value && idx < 4) {
                      (e.target.nextSibling as HTMLInputElement)?.focus();
                    }
                  }}
                  className="w-16 h-20 bg-slate-800 border border-slate-700 rounded-2xl text-center text-4xl font-bold text-white focus:ring-4 focus:ring-primary-500 outline-none transition-all"
                />
              ))}
            </div>

            {errors.otp && (
              <p className="text-red-500 text-sm mb-6 font-medium">
                {errors.otp}
              </p>
            )}

            <button
              disabled={loading}
              onClick={handleComplete}
              className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-6 rounded-2xl mb-8 transition-all shadow-xl shadow-primary-900/20 text-xl disabled:opacity-50"
            >
              {loading ? "Vérification..." : "Confirmer le code"}
            </button>

            <div className="text-lg">
              {timer > 0 ? (
                <p className="text-slate-500">
                  Renvoyer le code dans{" "}
                  <span className="text-primary-400 font-bold">{timer}s</span>
                </p>
              ) : (
                <button
                  onClick={() => setTimer(30)}
                  className="text-primary-400 font-bold hover:underline"
                >
                  Renvoyer le code
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
