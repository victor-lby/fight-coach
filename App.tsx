import React, { useState } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { Player } from './components/Player';
import { LoadingScreen } from './components/LoadingScreen';
import { generateWorkoutPlan } from './services/geminiService';
import { WorkoutConfig, WorkoutPlan } from './types';
import { tts } from './services/ttsService';

function App() {
  const [screen, setScreen] = useState<'setup' | 'loading' | 'player'>('setup');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);

  const handleGenerate = async (config: WorkoutConfig) => {
    setScreen('loading');
    setLoadingProgress(5); // Started
    
    try {
      // 1. Initialize AudioContext immediately on user gesture
      tts.init(); 
      
      // 2. Generate Text Plan (10-20% progress)
      const plan = await generateWorkoutPlan(config);
      setWorkoutPlan(plan);
      setLoadingProgress(20);

      // 3. Preload Audio (20-100% progress)
      // We pass a callback that scales the remaining 80% based on audio fetching
      await tts.preloadAudio(plan.segments, (percent) => {
        // Map 0-100 audio progress to 20-100 total progress
        const totalProgress = 20 + Math.floor(percent * 0.8);
        setLoadingProgress(totalProgress);
      });

      // 4. Ready
      setLoadingProgress(100);
      setTimeout(() => {
        setScreen('player');
      }, 500); // Small delay to show 100%

    } catch (error) {
      console.error(error);
      alert("Erro ao conectar com o treinador IA. Tente novamente.");
      setScreen('setup');
    }
  };

  const handleExit = () => {
    tts.cancel();
    setWorkoutPlan(null);
    setScreen('setup');
  };

  return (
    <main className="h-screen w-full bg-zinc-950 text-zinc-100 overflow-hidden relative">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>
      
      {screen === 'setup' && (
        <SetupScreen onGenerate={handleGenerate} isGenerating={false} />
      )}

      {screen === 'loading' && (
        <LoadingScreen progress={loadingProgress} />
      )}

      {screen === 'player' && workoutPlan && (
        <Player plan={workoutPlan} onExit={handleExit} />
      )}
    </main>
  );
}

export default App;