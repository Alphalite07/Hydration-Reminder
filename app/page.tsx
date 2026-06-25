"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Droplet, BellRing, BellOff } from "lucide-react";

export default function HydrationReminder() {
  const [isActive, setIsActive] = useState(false);
  const [intervalMinutes, setIntervalMinutes] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60 * 60);

  // Handle Notification Permissions
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  // Handle the live countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      // Trigger Notification
      if (Notification.permission === "granted") {
        new Notification("💧 Hydration Check!", {
          body: "Take a sip! It's time to drink some water.",
        });
      } else {
        alert("Time to drink some water!");
      }
      // Reset timer automatically
      setTimeLeft(intervalMinutes * 60);
    }

    return () => clearInterval(timer);
  }, [isActive, timeLeft, intervalMinutes]);

  // Format seconds into MM:SS
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const toggleTimer = () => {
    if (!isActive) {
      setTimeLeft(intervalMinutes * 60);
    }
    setIsActive(!isActive);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-900 via-blue-900 to-indigo-950 p-4 overflow-hidden relative">
      
      {/* Animated Background Orbs */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none"
      />
      <motion.div 
        animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"
      />

      {/* Main Glassmorphism Card */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-sm bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl rounded-3xl p-8 flex flex-col items-center text-white"
      >
        {/* Animated Droplet Icon */}
        <motion.div
          animate={isActive ? { y: [0, -10, 0], scale: [1, 1.05, 1] } : { y: 0, scale: 1 }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className={`p-4 rounded-full mb-6 ${isActive ? 'bg-cyan-500/20 text-cyan-300 shadow-[0_0_30px_rgba(6,182,212,0.3)]' : 'bg-white/5 text-white/50'}`}
        >
          <Droplet size={48} strokeWidth={1.5} />
        </motion.div>

        <h1 className="text-2xl font-light tracking-wide mb-1">Hydration</h1>
        <p className="text-sm text-cyan-200/60 mb-8 font-medium tracking-widest uppercase">Monitor</p>

        {/* Dynamic State Area */}
        <div className="h-24 flex items-center justify-center w-full mb-8">
          <AnimatePresence mode="wait">
            {isActive ? (
              <motion.div
                key="timer"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="text-6xl font-extralight tabular-nums tracking-tight text-cyan-50"
              >
                {formatTime(timeLeft)}
              </motion.div>
            ) : (
              <motion.div
                key="input"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center"
              >
                <div className="flex items-end gap-2">
                  <input
                    type="number"
                    value={intervalMinutes}
                    onChange={(e) => setIntervalMinutes(Math.max(1, Number(e.target.value)))}
                    className="w-20 bg-transparent text-5xl font-extralight text-center outline-none border-b-2 border-white/20 focus:border-cyan-400 transition-colors pb-1"
                    min="1"
                  />
                  <span className="text-white/50 pb-2 font-light">min</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={toggleTimer}
          className={`w-full py-4 rounded-2xl font-medium flex items-center justify-center gap-2 transition-all duration-300 ${
            isActive 
              ? "bg-white/10 hover:bg-white/20 text-white border border-white/10" 
              : "bg-cyan-500 hover:bg-cyan-400 text-cyan-950 shadow-[0_0_20px_rgba(6,182,212,0.4)]"
          }`}
        >
          {isActive ? (
            <>
              <BellOff size={20} />
              Stop Tracking
            </>
          ) : (
            <>
              <BellRing size={20} />
              Start Hydrating
            </>
          )}
        </motion.button>
      </motion.div>
    </div>
  );
}