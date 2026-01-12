import React, { useState, useEffect, useRef, useCallback } from 'react';
import { WorkoutPlan, SegmentType } from '../types';
import { tts } from '../services/ttsService';
import { Button } from './Button';

// Internal Sound Service (Web Audio API)
class SoundEffects {
  private ctx: AudioContext | null = null;

  constructor() {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      this.ctx = new AudioContextClass();
    }
  }

  playBell() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    // Bell sound
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime); // Ding
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 1.5); // Decay pitch
    
    gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 1.5);

    osc.start();
    osc.stop(this.ctx.currentTime + 1.5);
  }

  playBeep() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }
}

const sfx = new SoundEffects();

interface PlayerProps {
  plan: WorkoutPlan;
  onExit: () => void;
}

export const Player: React.FC<PlayerProps> = ({ plan, onExit }) => {
  const [hasStarted, setHasStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(plan.segments[0].duration);
  const [isPaused, setIsPaused] = useState(false);
  const [countdown, setCountdown] = useState(5);
  
  // Visual Flash State
  const [flash, setFlash] = useState<'none' | 'green' | 'red' | 'orange'>('none');

  const timerRef = useRef<number | null>(null);

  const currentSegment = plan.segments[currentIndex];
  const nextSegment = plan.segments[currentIndex + 1];

  // Helper to determine voice properties based on segment type
  const speakSegment = (seg: typeof currentSegment) => {
    // We now just pass the type, and the TTS Service handles the prompt emotion/direction
    tts.speak(seg.text, seg.type, { volume: 1.0 });
  };

  const handleStart = () => {
    tts.init();
    tts.speak("Atenção. Preparar para o combate. 5 segundos.", SegmentType.INSTRUCTION);
    setHasStarted(true);
  };

  const nextSegmentHandler = useCallback(() => {
    if (currentIndex < plan.segments.length - 1) {
      const nextIdx = currentIndex + 1;
      const nextSeg = plan.segments[nextIdx];
      const prevSeg = plan.segments[currentIndex];

      // Logic for Bell and Visual Flash
      const isRoundStart = (nextSeg.type === SegmentType.ROUND_ACTIVE && prevSeg.type !== SegmentType.ROUND_ACTIVE) || 
                           (nextSeg.roundNumber !== undefined && nextSeg.roundNumber !== prevSeg.roundNumber && nextSeg.type === SegmentType.ROUND_ACTIVE);
      
      const isRestStart = nextSeg.type === SegmentType.ROUND_REST;
      const isMotivation = nextSeg.type === SegmentType.MOTIVATION;

      if (isRoundStart) {
        sfx.playBell();
        setFlash('green');
        setTimeout(() => setFlash('none'), 500);
      } else if (isRestStart) {
        sfx.playBell();
        setFlash('red');
        setTimeout(() => setFlash('none'), 500);
      } else if (isMotivation) {
        setFlash('orange');
        setTimeout(() => setFlash('none'), 300);
      }

      setCurrentIndex(nextIdx);
      setTimeLeft(nextSeg.duration);
      
      speakSegment(nextSeg);
    } else {
      sfx.playBell();
      sfx.playBell();
      tts.speak("Treino encerrado. Bom descanso.", SegmentType.COOLDOWN);
      setIsPaused(true);
    }
  }, [currentIndex, plan.segments]);

  // Initial Countdown
  useEffect(() => {
    if (!hasStarted) return;
    if (countdown > 0) {
      const id = window.setTimeout(() => {
        sfx.playBeep();
        setCountdown(c => c - 1)
      }, 1000);
      return () => window.clearTimeout(id);
    } else if (countdown === 0 && currentIndex === 0 && timeLeft === plan.segments[0].duration) {
      sfx.playBell();
      setFlash('green');
      setTimeout(() => setFlash('none'), 500);
      speakSegment(currentSegment);
    }
  }, [hasStarted, countdown, currentIndex, timeLeft, plan.segments, currentSegment.text]);

  // Main Timer
  useEffect(() => {
    if (!hasStarted || countdown > 0 || isPaused) return;

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          nextSegmentHandler();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [hasStarted, countdown, isPaused, nextSegmentHandler]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!hasStarted) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-zinc-950 text-center">
        <h2 className="text-4xl font-black mb-2 text-zinc-100 uppercase tracking-tighter">{plan.title}</h2>
        <p className="text-zinc-400 mb-8 max-w-xs mx-auto">{plan.description}</p>
        
        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl w-full max-w-sm mb-8">
           <div className="flex justify-between text-sm text-zinc-400 mb-2 uppercase tracking-widest font-bold">
             <span>Tempo Total</span>
             <span className="text-white">{Math.round(plan.totalDuration / 60)} Min</span>
           </div>
           <div className="flex justify-between text-sm text-zinc-400 uppercase tracking-widest font-bold">
             <span>Sequências</span>
             <span className="text-white">{plan.segments.length}</span>
           </div>
        </div>

        <Button onClick={handleStart} size="xl" variant="primary" className="w-full max-w-xs animate-bounce shadow-red-900/50">
          INICIAR COMBATE
        </Button>
        <button onClick={onExit} className="mt-8 text-zinc-600 hover:text-zinc-400 font-medium text-sm tracking-wider uppercase">
          Cancelar
        </button>
      </div>
    );
  }

  if (countdown > 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-zinc-950">
        <span className="text-[15rem] font-black text-red-600 leading-none font-['Teko'] animate-pulse">
          {countdown}
        </span>
      </div>
    );
  }

  // Define styles based on segment type
  const isRest = currentSegment.type === SegmentType.ROUND_REST;
  const isInstruction = currentSegment.type === SegmentType.INSTRUCTION;
  const isMotivation = currentSegment.type === SegmentType.MOTIVATION;
  
  let bgClass = "bg-zinc-950";
  let textClass = "text-white";
  
  if (isRest) {
    bgClass = "bg-emerald-950";
    textClass = "text-emerald-400";
  } else if (isInstruction) {
    bgClass = "bg-blue-950";
    textClass = "text-blue-200";
  } else if (isMotivation) {
    bgClass = "bg-amber-600";
    textClass = "text-black";
  }

  // Flash Overlay
  let flashColor = "";
  if (flash === 'green') flashColor = "bg-green-500/80";
  if (flash === 'red') flashColor = "bg-red-500/80";
  if (flash === 'orange') flashColor = "bg-amber-500/80";

  return (
    <div className={`h-full flex flex-col relative transition-colors duration-200 ${bgClass}`}>
      {/* Flash Overlay */}
      {flash !== 'none' && (
        <div className={`absolute inset-0 z-50 pointer-events-none ${flashColor} animate-out fade-out duration-300`} />
      )}

      {/* Top Info */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-10">
        <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-lg border border-white/5">
          <span className={`text-base font-black uppercase tracking-wider ${isMotivation ? 'text-black/80' : 'text-white'}`}>
            {currentSegment.type === 'warmup' ? 'AQUECIMENTO' : 
             currentSegment.type === 'cooldown' ? 'FINALIZAÇÃO' :
             currentSegment.type === 'rest' ? 'DESCANSO' :
             currentSegment.type === 'motivation' ? 'MOTIVAÇÃO' :
             currentSegment.roundNumber ? `ROUND ${currentSegment.roundNumber}` : 
             'TÉCNICA'}
          </span>
        </div>
        <button onClick={onExit} className={`bg-black/40 p-2 rounded-lg hover:text-red-500 transition-colors ${isMotivation ? 'text-black/50' : 'text-white/50'}`}>
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>

      {/* Main Action Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center z-0">
        
        {/* Big Timer */}
        <div className={`font-['Teko'] text-[12rem] leading-none font-bold tracking-tighter opacity-20 select-none ${textClass} absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`}>
          {formatTime(timeLeft)}
        </div>

        {/* Command */}
        <h2 className={`relative text-5xl md:text-7xl font-black uppercase mb-6 leading-[0.9] tracking-tight drop-shadow-2xl transition-all duration-200 ${isMotivation ? 'scale-110 rotate-1' : ''} ${textClass}`}>
          {currentSegment.text}
        </h2>

        {/* Technical Detail */}
        {currentSegment.details && !isMotivation && (
          <div className="relative bg-black/40 px-6 py-3 rounded-xl backdrop-blur-sm border border-white/10 mt-4">
            <p className="text-xl md:text-2xl font-bold uppercase tracking-wide text-zinc-300">
              {currentSegment.details}
            </p>
          </div>
        )}

      </div>

      {/* Controls & Next Up */}
      <div className={`backdrop-blur-xl border-t border-white/5 p-6 pb-10 ${isMotivation ? 'bg-black/20' : 'bg-zinc-900/80'}`}>
        <div className="flex justify-between items-center max-w-lg mx-auto">
          <div className="flex flex-col text-left overflow-hidden mr-4">
             <span className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${isMotivation ? 'text-black/60' : 'text-zinc-500'}`}>Na Sequência</span>
             <span className={`font-bold text-xl truncate leading-none ${isMotivation ? 'text-black' : 'text-zinc-200'}`}>
               {nextSegment ? nextSegment.text : "FIM"}
             </span>
          </div>

          <div className="flex gap-6 shrink-0">
            <button 
              onClick={() => {
                const newPaused = !isPaused;
                setIsPaused(newPaused);
                if(newPaused) tts.cancel();
              }}
              className="w-16 h-16 rounded-2xl bg-zinc-100 text-black flex items-center justify-center active:scale-95 transition-all shadow-xl shadow-white/5 hover:bg-white"
            >
              {isPaused ? (
                <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              ) : (
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              )}
            </button>
            
            <button 
              onClick={nextSegmentHandler}
              className={`w-16 h-16 rounded-2xl flex items-center justify-center active:scale-95 transition-all border ${isMotivation ? 'bg-black text-amber-500 border-black' : 'bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-700'}`}
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"></path></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};