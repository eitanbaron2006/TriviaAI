
import React from 'react';
import { PERSONALITIES, CATEGORIES, LANGUAGES, UI_TRANSLATIONS } from '../constants';
import { HostPersonality } from '../types';

interface HostSelectorProps {
  onStart: (personality: HostPersonality, category: string, language: string) => void;
  loading: boolean;
  selectedGlobalLanguage: string;
  onLanguageChange: (language: string) => void;
}

const HostSelector: React.FC<HostSelectorProps> = ({ onStart, loading, selectedGlobalLanguage, onLanguageChange }) => {
  const [selectedPersonality, setSelectedPersonality] = React.useState<HostPersonality>(PERSONALITIES[0].id);
  const [selectedCategory, setSelectedCategory] = React.useState(CATEGORIES[0]);

  const t = UI_TRANSLATIONS[selectedGlobalLanguage] || UI_TRANSLATIONS['English'];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 mt-12">
      <h1 className="text-4xl font-bold text-center mb-8 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
        {t.title} {t.subtitle}
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Personality Grid */}
        <div className="space-y-4">
          <label className="text-lg font-semibold text-gray-300">{t.chooseHost}</label>
          <div className="grid grid-cols-1 gap-4">
            {PERSONALITIES.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPersonality(p.id)}
                className={`p-4 rounded-xl text-start transition-all border-2 ${
                  selectedPersonality === p.id 
                    ? 'border-blue-500 bg-blue-900/30' 
                    : 'border-gray-700 bg-gray-900 hover:border-gray-500'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{p.icon}</span>
                  <div>
                    <h3 className="font-bold">{t.personalities[p.name]?.name || p.name}</h3>
                    <p className="text-sm text-gray-400">{t.personalities[p.name]?.description || p.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Category, Language & Start */}
        <div className="flex flex-col justify-between">
          <div className="space-y-8">
            <div className="space-y-4">
              <label className="text-lg font-semibold text-gray-300">{t.selectCategory}</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full transition-all border ${
                      selectedCategory === cat
                        ? 'bg-blue-600 border-blue-500'
                        : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                    }`}
                  >
                    {t.categories[cat] || cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-lg font-semibold text-gray-300">{t.selectLanguage}</label>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => onLanguageChange(lang.name)}
                    className={`px-4 py-2 rounded-full transition-all border ${
                      selectedGlobalLanguage === lang.name
                        ? 'bg-green-600 border-green-500'
                        : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                    }`}
                  >
                    {lang.nativeName}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            disabled={loading}
            onClick={() => onStart(selectedPersonality, selectedCategory, selectedGlobalLanguage)}
            className={`mt-12 w-full py-4 rounded-xl text-xl font-bold uppercase tracking-widest transition-all ${
              loading 
                ? 'bg-gray-600 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg hover:shadow-blue-500/50'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <i className="fas fa-spinner animate-spin"></i> {t.loading}
              </span>
            ) : (
              t.startGame
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HostSelector;
