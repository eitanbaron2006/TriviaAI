
import React from 'react';
import { TriviaQuestion } from '../types';
import { UI_TRANSLATIONS } from '../constants';

interface TriviaBoardProps {
  question: TriviaQuestion | null;
  score: number;
  questionIndex: number;
  totalQuestions: number;
  isHostSpeaking: boolean;
  language: string;
}

const TriviaBoard: React.FC<TriviaBoardProps> = ({ 
  question, 
  score, 
  questionIndex, 
  totalQuestions,
  isHostSpeaking,
  language
}) => {
  if (!question) return null;

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS['English'];

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 animate-fade-in">
      <div className="bg-gray-800 rounded-3xl p-8 border border-gray-700 shadow-2xl relative overflow-hidden">
        {/* Progress Bar */}
        <div className="absolute top-0 start-0 h-1 bg-blue-500 transition-all duration-500" 
             style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}></div>
        
        <div className="flex justify-between items-center mb-6">
          <span className="bg-blue-900/50 text-blue-400 px-3 py-1 rounded-lg text-xs font-bold uppercase">
            {t.question} {questionIndex + 1} / {totalQuestions}
          </span>
          <span className="flex items-center gap-2 text-yellow-400 font-mono text-xl">
            <i className="fas fa-trophy"></i> {score}
          </span>
        </div>

        <h2 className="text-2xl font-bold leading-tight mb-6">
          {question.question}
        </h2>

        {isHostSpeaking && (
          <div className="flex items-center justify-center gap-2 py-4 text-blue-400 italic text-sm animate-pulse">
            <i className="fas fa-volume-up"></i>
            <span>{t.hostSpeaking}</span>
          </div>
        )}

        <div className="mt-8 pt-8 border-t border-gray-700">
          <p className="text-gray-400 text-sm flex items-center gap-2">
            <i className="fas fa-microphone text-green-500 animate-pulse"></i>
            {t.sayAnswer}
          </p>
        </div>
      </div>

      {/* Grounding Source Attribution */}
      {question.sources && question.sources.length > 0 && (
        <div className="mt-4 px-4 py-2 bg-gray-900/50 rounded-lg text-xs text-gray-500 flex flex-wrap gap-4 items-center">
          <span>{t.sources}</span>
          {question.sources.map((s, idx) => (
            <a key={idx} href={s.uri} target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 flex items-center gap-1 transition-colors">
              <i className="fas fa-external-link-alt"></i> {s.title}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default TriviaBoard;
