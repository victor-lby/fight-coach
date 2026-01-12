export enum FightStyle {
  BOXING = 'Boxe',
  MUAY_THAI = 'Muay Thai',
  MIXED = 'Misto (MMA Striking)'
}

export enum TrainingType {
  HEAVY_BAG = 'Saco de Pancada',
  MITTS = 'Manopla',
  SHADOW = 'Sombra',
  TECHNICAL = 'Técnico',
  WARMUP = 'Aquecimento'
}

export enum Difficulty {
  BEGINNER = 'Iniciante',
  INTERMEDIATE = 'Intermediário',
  ADVANCED = 'Avançado',
  PRO = 'Profissional'
}

export enum Intensity {
  LOW = 'Baixa',
  MEDIUM = 'Média',
  HIGH = 'Alta',
  HIIT = 'HIIT (Máxima)'
}

export interface WorkoutConfig {
  style: FightStyle;
  type: TrainingType;
  difficulty: Difficulty;
  intensity: Intensity;
  durationMinutes: number;
}

export enum SegmentType {
  WARMUP = 'warmup',
  ROUND_ACTIVE = 'active',
  ROUND_REST = 'rest',
  INSTRUCTION = 'instruction',
  COOLDOWN = 'cooldown',
  MOTIVATION = 'motivation'
}

export interface WorkoutSegment {
  id: string;
  type: SegmentType;
  text: string; // The command: e.g., "Jab, Direto" or "Descanse"
  details?: string; // Technical details or motivational text
  duration: number; // In seconds
  roundNumber?: number; // Only for active/rest segments
}

export interface WorkoutPlan {
  title: string;
  description: string;
  totalDuration: number;
  segments: WorkoutSegment[];
}