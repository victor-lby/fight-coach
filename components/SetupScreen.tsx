import React, { useState } from 'react';
import { FightStyle, TrainingType, Difficulty, Intensity, WorkoutConfig } from '../types';
import { Button } from './Button';
import { Select } from './Select';

interface SetupScreenProps {
  onGenerate: (config: WorkoutConfig) => void;
  isGenerating: boolean;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onGenerate, isGenerating }) => {
  const [style, setStyle] = useState<FightStyle>(FightStyle.BOXING);
  const [type, setType] = useState<TrainingType>(TrainingType.HEAVY_BAG);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);
  const [intensity, setIntensity] = useState<Intensity>(Intensity.MEDIUM);
  const [duration, setDuration] = useState<string>("30");

  const handleSubmit = () => {
    onGenerate({
      style,
      type,
      difficulty,
      intensity,
      durationMinutes: parseInt(duration)
    });
  };

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 animate-in fade-in duration-500">
      <header className="mb-6 text-center">
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500 tracking-tighter">
          FIGHT COACH
        </h1>
        <p className="text-zinc-400 mt-2">Configure seu treino de hoje</p>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto pb-4 px-1">
        
        <Select 
          label="Estilo de Luta"
          value={style}
          onChange={(e) => setStyle(e.target.value as FightStyle)}
          options={Object.values(FightStyle)}
        />

        <Select 
          label="Tipo de Treino"
          value={type}
          onChange={(e) => setType(e.target.value as TrainingType)}
          options={Object.values(TrainingType)}
        />

        <div className="grid grid-cols-2 gap-4">
          <Select 
            label="Nível"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            options={Object.values(Difficulty)}
          />

          <Select 
            label="Intensidade"
            value={intensity}
            onChange={(e) => setIntensity(e.target.value as Intensity)}
            options={Object.values(Intensity)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
           <label className="text-zinc-400 text-sm font-medium uppercase tracking-wider pl-1">
            Duração (Minutos)
          </label>
          <div className="grid grid-cols-4 gap-2">
            {["15", "30", "45", "60"].map(min => (
              <button
                key={min}
                onClick={() => setDuration(min)}
                className={`py-3 rounded-xl font-bold transition-all ${
                  duration === min 
                    ? 'bg-red-600 text-white shadow-lg shadow-red-900/20 scale-105' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {min}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-zinc-800">
        <Button 
          variant="primary" 
          size="xl" 
          fullWidth 
          onClick={handleSubmit}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              CRIANDO TREINO...
            </span>
          ) : "GERAR TREINO"}
        </Button>
      </div>
    </div>
  );
};