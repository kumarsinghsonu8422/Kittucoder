import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mic, Power, Globe, Sparkles, Heart } from "lucide-react";
import { LiveSession, SessionState } from "./lib/LiveSession";

export default function App() {
  const [state, setState] = useState<SessionState>("disconnected");
  const sessionRef = useRef<LiveSession | null>(null);

  useEffect(() => {
    sessionRef.current = new LiveSession(setState);
    return () => {
      sessionRef.current?.disconnect();
    };
  }, []);

  const toggleConnection = () => {
    if (state === "disconnected") {
      sessionRef.current?.connect();
    } else {
      sessionRef.current?.disconnect();
    }
  };

  const getStatusColor = () => {
    switch (state) {
      case "connecting": return "text-yellow-400 shadow-yellow-500/50";
      case "idle": return "text-blue-400 shadow-blue-500/50";
      case "listening": return "text-green-400 shadow-green-500/50";
      case "speaking": return "text-pink-400 shadow-pink-500/50";
      default: return "text-gray-500 shadow-gray-500/20";
    }
  };

  const getGlowColor = () => {
    switch (state) {
      case "connecting": return "bg-yellow-500/20";
      case "idle": return "bg-blue-500/20";
      case "listening": return "bg-green-500/20";
      case "speaking": return "bg-pink-500/20";
      default: return "bg-transparent";
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center overflow-hidden font-sans selection:bg-pink-500/30">
      {/* Background Ambience */}
      <div className={`fixed inset-0 transition-colors duration-1000 ${getGlowColor()}`} />
      
      {/* Floating Particles/Accents */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          animate={{ 
            y: [0, -20, 0],
            opacity: [0.2, 0.5, 0.2]
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 text-pink-500/20"
        >
          <Heart size={48} />
        </motion.div>
        <motion.div 
          animate={{ 
            y: [0, 20, 0],
            opacity: [0.2, 0.5, 0.2]
          }}
          transition={{ duration: 5, repeat: Infinity, delay: 1 }}
          className="absolute bottom-1/4 right-1/4 text-blue-500/20"
        >
          <Sparkles size={48} />
        </motion.div>
      </div>

      {/* Main Container */}
      <div className="relative z-10 flex flex-col items-center gap-12 w-full max-w-md px-6">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-5xl font-black tracking-tighter italic bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
            KITTU
          </h1>
          <p className="text-gray-400 text-sm mt-2 font-medium tracking-widest uppercase">
            Your Sassy AI Bestie
          </p>
        </motion.div>

        {/* Visualizer / Central Button */}
        <div className="relative flex items-center justify-center w-64 h-64">
          {/* Waveform Rings */}
          <AnimatePresence>
            {(state === "speaking" || state === "listening") && (
              <>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 0.1 }}
                  exit={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className={`absolute inset-0 rounded-full border-2 ${state === 'speaking' ? 'border-pink-500' : 'border-green-500'}`}
                />
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.8, opacity: 0.05 }}
                  exit={{ scale: 2.5, opacity: 0 }}
                  transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                  className={`absolute inset-0 rounded-full border-2 ${state === 'speaking' ? 'border-pink-500' : 'border-green-500'}`}
                />
              </>
            )}
          </AnimatePresence>

          {/* Main Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleConnection}
            className={`relative z-20 w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl ${
              state === 'disconnected' 
                ? 'bg-gray-900 border-2 border-gray-800 hover:border-pink-500/50' 
                : 'bg-black border-2 ' + getStatusColor().split(' ')[0]
            }`}
          >
            <div className={`absolute inset-0 rounded-full blur-2xl opacity-20 ${getGlowColor()}`} />
            
            {state === 'disconnected' ? (
              <Power size={64} className="text-gray-600 group-hover:text-pink-500 transition-colors" />
            ) : (
              <motion.div
                animate={state === 'speaking' ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <Mic size={64} className={getStatusColor()} />
              </motion.div>
            )}
          </motion.button>
        </div>

        {/* Status Indicator */}
        <div className="flex flex-col items-center gap-4">
          <motion.div 
            key={state}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`px-6 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-sm font-bold tracking-wider uppercase ${getStatusColor()}`}
          >
            {state}
          </motion.div>

          <p className="text-gray-500 text-xs text-center max-w-[200px] leading-relaxed">
            {state === 'disconnected' 
              ? "Tap the power button to wake me up. Don't keep me waiting!" 
              : state === 'idle' 
              ? "I'm listening... say something smart." 
              : state === 'speaking'
              ? "Listen closely, I'm dropping wisdom."
              : "Connecting to the mainframe..."}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex gap-8 mt-4">
          <div className="flex flex-col items-center gap-1 text-gray-600">
            <Globe size={20} />
            <span className="text-[10px] uppercase font-bold tracking-tighter">Web Tools</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-gray-600">
            <Sparkles size={20} />
            <span className="text-[10px] uppercase font-bold tracking-tighter">AI Core</span>
          </div>
        </div>
      </div>

      {/* Bottom Gradient Overlay */}
      <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />
    </div>
  );
}
