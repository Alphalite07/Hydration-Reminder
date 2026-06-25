"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Droplet, BellRing, BellOff, Clock, CheckCircle2 } from "lucide-react";

export default function HydrationReminder() {
  const [isActive, setIsActive] = useState(false);
  const [intervalMinutes, setIntervalMinutes] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60 * 60);
  const [lastHydrated, setLastHydrated] = useState<string | null>(null);

  const presets = [
    { label: "15m", value: 15 },
    { label: "30m", value: 30 },
    { label: "1h", value: 60 },
    { label: "2h", value: 120 },
  ];

  // Handle Notification Permissions
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  const recordHydration = () => {
    const now = new Date();
    setLastHydrated(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setTimeLeft(intervalMinutes * 60); // Reset timer
  };

  // Handle the live countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      if (Notification.permission === "granted") {
        new Notification("💧 Time to Hydrate!", {
          body: "Take a sip! Log your drink to reset the timer.",
        });
      } else {
        alert("Time to drink some water!");
      }
      setIsActive(false); // Pause and wait for user to confirm they drank
    }

    return () => clearInterval(timer);
  }, [isActive, timeLeft, intervalMinutes]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  const toggleTimer = () => {
    if (!isActive && timeLeft === 0) {
      setTimeLeft(intervalMinutes * 60);
    }
    setIsActive(!isActive);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4 overflow-hidden relative font-sans text-zinc-100">
      
      {/* Dark Theme Ambient Glow */}
      <motion.div 
        animate={{ opacity: [0.1, 0.2, 0.1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"
      />

      {/* Main App Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-sm bg-zinc-950/80 backdrop-blur-2xl border border-zinc-800 shadow-2xl rounded-3xl p-8 flex flex-col items-center"
      >
        {/* Header & Icon */}
        <motion.div
          animate={isActive ? { y: [0, -6, 0] } : { y: 0 }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className={`p-4 rounded-2xl mb-6 transition-colors duration-500 ${
            isActive ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
          }`}
        >
          <Droplet size={40} strokeWidth={1.5} />
        </motion.div>

        {/* Timestamp / Status Bar */}
        <div className="flex items-center gap-2 text-xs font-medium tracking-wide uppercase text-zinc-500 mb-8 bg-zinc-900/50 px-4 py-2 rounded-full border border-zinc-800/50">
          <Clock size={14} />
          {lastHydrated ? `Last drink: ${lastHydrated}` : "Awaiting first drink"}
        </div>

        {/* Dynamic State Area */}
        <div className="h-32 flex flex-col items-center justify-center w-full mb-6">
          <AnimatePresence mode="wait">
            {isActive ? (
              <motion.div
                key="timer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-7xl font-extralight tabular-nums tracking-tighter text-white"
              >
                {formatTime(timeLeft)}
              </motion.div>
            ) : (
              <motion.div
                key="setup"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center w-full"
              >
                {/* Preset Time Stamps */}
                <div className="flex gap-2 mb-6 w-full justify-center">
                  {presets.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setIntervalMinutes(preset.value);
                        setTimeLeft(preset.value * 60);
                      }}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        intervalMinutes === preset.value
                          ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]"
                          : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 border border-zinc-800"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Custom Input */}
                <div className="flex items-center gap-3">
                  <span className="text-zinc-500 text-sm">Custom:</span>
                  <input
                    type="number"
                    value={intervalMinutes}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value));
                      setIntervalMinutes(val);
                      setTimeLeft(val * 60);
                    }}
                    className="w-16 bg-zinc-900 text-xl font-light text-center outline-none border border-zinc-800 rounded-lg focus:border-blue-500 transition-colors py-1 text-white"
                    min="1"
                  />
                  <span className="text-zinc-500 text-sm">min</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Buttons */}
        <div className="w-full space-y-3">
          {/* Record Drink Button (Visible only when active or time is up) */}
          <AnimatePresence>
            {(isActive || (!isActive && timeLeft === 0)) && (
              <motion.button
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                onClick={recordHydration}
                className="w-full py-4 rounded-2xl font-medium flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-all"
              >
                <CheckCircle2 size={18} className="text-green-500" />
                I drank water!
              </motion.button>
            )}
          </AnimatePresence>

          {/* Start/Stop Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={toggleTimer}
            className={`w-full py-4 rounded-2xl font-medium flex items-center justify-center gap-2 transition-all duration-300 ${
              isActive 
                ? "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20" 
                : "bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]"
            }`}
          >
            {isActive ? (
              <>
                <BellOff size={18} />
                Pause Timer
              </>
            ) : (
              <>
                <BellRing size={18} />
                {timeLeft === 0 ? "Restart Tracker" : "Start Tracking"}
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}