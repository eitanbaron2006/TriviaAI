
export enum HostPersonality {
  ENERGIZER = 'Energizer Bunny',
  SNOB = 'Intellectual Snob',
  ZEN = 'Zen Master',
  CYNIC = 'Cynical Robot'
}

export interface TriviaQuestion {
  question: string;
  correctAnswer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  funFact: string;
  sources: { title: string; uri: string }[];
}

export interface GameState {
  currentQuestion: TriviaQuestion | null;
  score: number;
  questionIndex: number;
  isGameOver: boolean;
  history: string[];
}
