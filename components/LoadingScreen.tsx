import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  progress: number; // 0 to 100
}

const TIPS = [
  "A força do soco não vem do braço, mas dos pés e do giro do quadril, criando um efeito chicote.",
  "Mantenha o queixo sempre colado no peito e os ombros relaxados para proteger o queixo de nocautes.",
  "Nunca cruze as pernas ao se movimentar. Mantenha a base sempre aberta e estável para não perder o equilíbrio.",
  "Solte o ar bruscamente a cada golpe. Isso contrai o abdômen, protege contra contra-golpes e aumenta a potência.",
  "No Muay Thai, ao chutar, gire o pé de apoio e lance o quadril para frente como se fosse atravessar o adversário.",
  "A guarda não é apenas segurar as mãos no rosto, mas manter os cotovelos fechados para proteger as costelas.",
  "Recolha o golpe na mesma velocidade que lançou. 'Bateu, voltou'. Não deixe sua mão parada no ar admirando o soco.",
  "Use o Jab para medir a distância e frustrar o oponente. É a chave para abrir a guarda adversária para golpes fortes."
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ progress }) => {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex(prev => (prev + 1) % TIPS.length);
    }, 20000); // 20 seconds per tip
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-8 bg-zinc-950 text-center relative overflow-hidden">
      {/* Background Pulse */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
         <div className="w-64 h-64 bg-red-900/50 rounded-full blur-3xl animate-pulse" />
      </div>

      <h2 className="text-3xl font-black uppercase tracking-tighter text-zinc-100 mb-8 z-10 font-['Teko']">
        Preparando Combate
      </h2>

      {/* Progress Circle/Bar */}
      <div className="w-full max-w-xs bg-zinc-900 rounded-full h-4 mb-4 overflow-hidden border border-zinc-800 z-10">
        <div 
          className="bg-red-600 h-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <span className="text-5xl font-black text-white font-['Teko'] mb-8 z-10">
        {progress}%
      </span>

      {/* Tip Container */}
      <div className="h-32 flex items-center justify-center max-w-sm z-10">
        <div key={tipIndex} className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <span className="text-red-600 font-bold block mb-2 uppercase tracking-[0.2em] text-xs">
            Dica do Treinador
          </span>
          <p className="text-zinc-300 text-sm md:text-base font-medium leading-relaxed italic">
            "{TIPS[tipIndex]}"
          </p>
        </div>
      </div>
    </div>
  );
};