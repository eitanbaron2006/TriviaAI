
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import HostSelector from './components/HostSelector';
import TriviaBoard from './components/TriviaBoard';
import { HostPersonality, TriviaQuestion, GameState } from './types';
import { PERSONALITIES, UI_TRANSLATIONS } from './constants';
import { fetchTriviaQuestions, decodeBase64, decodeAudioData, encodePCM } from './services/geminiService';

const App: React.FC = () => {
  const [personality, setPersonality] = useState<HostPersonality | null>(null);
  const [category, setCategory] = useState<string>('');
  const [language, setLanguage] = useState<string>(() => localStorage.getItem('trivia_language') || 'English');
  const [selectedVoice, setSelectedVoice] = useState<string>(() => localStorage.getItem('trivia_voice') || 'default');
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
  const questionsRef = useRef<TriviaQuestion[]>([]);
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: null,
    score: 0,
    questionIndex: 0,
    isGameOver: false,
    history: []
  });

  const [isHostSpeaking, setIsHostSpeaking] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');

  // Refs for Audio
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);

  const startGame = async (p: HostPersonality, c: string, l: string) => {
    setLoading(true);
    setPersonality(p);
    setCategory(c);
    setLanguage(l);

    // Initialize AudioContext synchronously on user gesture to avoid browser autoplay blocking
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      outputNodeRef.current = audioContextRef.current.createGain();
      outputNodeRef.current.connect(audioContextRef.current.destination);
    } else if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    
    if (!inputContextRef.current) {
      inputContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    } else if (inputContextRef.current.state === 'suspended') {
      inputContextRef.current.resume();
    }

    try {
      const qs = await fetchTriviaQuestions(c, l);
      setQuestions(qs);
      questionsRef.current = qs;
      setGameState(prev => ({
        ...prev,
        currentQuestion: qs[0],
        questionIndex: 0,
        score: 0,
        isGameOver: false
      }));
      setLoading(false);
      connectToHost(p, qs[0], l);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const connectToHost = async (p: HostPersonality, firstQuestion: TriviaQuestion, selectedLang: string) => {
    setConnectionStatus('connecting');
    const hostData = PERSONALITIES.find(h => h.id === p)!;
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

    const finalVoice = selectedVoice === 'default' ? hostData.voice : selectedVoice;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-3.1-flash-live-preview',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: finalVoice as any } },
          },
          tools: [{
            functionDeclarations: [
              {
                name: "reportCorrectAnswer",
                description: "Call this tool IMMEDIATELY when the user answers the trivia question correctly, so the game score updates.",
              },
              {
                name: "reportWrongAnswer",
                description: "Call this tool IMMEDIATELY when the user answers incorrectly or says they do not know, so the system can prepare the next question.",
              }
            ]
          }],
          systemInstruction: `You MUST speak and respond ONLY in ${selectedLang}. ${hostData.instruction}. You are hosting a trivia game for the category: ${category}. 
          Rules:
          1. Ask the question clearly.
          2. Listen to the user's answer.
          3. If they are correct, congratulate them in your personality and you MUST immediately call the "reportCorrectAnswer" tool to update the score. Then stop and wait for the system.
          4. If they are wrong or say they do not know, explain why, tell them the correct answer and fun fact, and you MUST immediately call the "reportWrongAnswer" tool.
          5. When the user is correct or wrong, the system will update the question behind the scenes. Wait for the system to provide the next question before asking it.
          Current Question to start with: "${firstQuestion.question}". Correct Answer: "${firstQuestion.correctAnswer}". Fun fact: "${firstQuestion.funFact}".`,
        },
        callbacks: {
          onopen: () => {
            setConnectionStatus('connected');
            
            // Send initial prompt to kick off the game
            sessionPromise.then((session) => {
              session.sendRealtimeInput({ 
                text: `Let's begin! Please introduce yourself, the category (${category}), and ask the first question.` 
              });
            });

            // Microphone Streaming
            const source = inputContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = inputContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmData = encodePCM(inputData);
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ audio: { data: pcmData, mimeType: 'audio/pcm;rate=16000' } });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputContextRef.current!.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Check for tool call
            if (msg.toolCall) {
              const calls = msg.toolCall.functionCalls;
              if (calls && calls.length > 0) {
                const call = calls[0];
                if (call.name === "reportCorrectAnswer") {
                  handleCorrectAnswer();
                  
                  // Send response back
                  sessionPromise.then((session) => {
                    session.sendToolResponse({
                      functionResponses: [{
                        id: call.id,
                        name: "reportCorrectAnswer",
                        response: { status: "success", info: "Score updated, moving to next question." }
                      }]
                    });
                  });
                } else if (call.name === "reportWrongAnswer") {
                  handleWrongAnswer();
                  
                  // Send response back
                  sessionPromise.then((session) => {
                    session.sendToolResponse({
                      functionResponses: [{
                        id: call.id,
                        name: "reportWrongAnswer",
                        response: { status: "success", info: "Wrong answer reported. Advance will trigger after host finishes speaking." }
                      }]
                    });
                  });
                }
              }
            }

            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              setIsHostSpeaking(true);
              const ctx = audioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decodeBase64(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputNodeRef.current!);
              source.addEventListener('ended', () => {
                activeSourcesRef.current.delete(source);
                if (activeSourcesRef.current.size === 0) {
                  setIsHostSpeaking(false);
                }
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              activeSourcesRef.current.add(source);
            }

            if (msg.serverContent?.interrupted) {
              activeSourcesRef.current.forEach(s => s.stop());
              activeSourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsHostSpeaking(false);
            }
          },
          onerror: (e) => {
            console.error("Live API Error", e);
            setConnectionStatus('error');
          },
          onclose: () => {
            setConnectionStatus('idle');
          }
        }
      });

      sessionRef.current = await sessionPromise;
      
    } catch (err) {
      console.error("Failed to connect", err);
      setConnectionStatus('error');
    }
  };

  const handleWrongAnswer = () => {
    setGameState(prev => {
      const qs = questionsRef.current;
      const nextIdx = prev.questionIndex + 1;
      
      if (nextIdx >= qs.length) {
        if (sessionRef.current) {
          sessionRef.current.sendRealtimeInput({
            text: `The user answered incorrectly. That was the final question! The game is now over. Tell the user they were incorrect, state the correct answer and the fun fact, then congratulate them on completing the game with a final score of ${prev.score} and say goodbye. Do NOT ask any more questions.`
          });
        }
        return { ...prev, isGameOver: true };
      }
      const nextQ = qs[nextIdx];
      
      // Update the AI session with new context
      if (sessionRef.current) {
        sessionRef.current.sendRealtimeInput({
          text: `The user answered incorrectly. Explain why they are incorrect, provide the correct answer and the fun fact. Then, present the next question. Question ${nextIdx + 1}: "${nextQ.question}". Correct Answer: "${nextQ.correctAnswer}". Fun fact: "${nextQ.funFact}".`
        });
      }
      
      return {
        ...prev,
        questionIndex: nextIdx,
        currentQuestion: nextQ
      };
    });
  };

  const resetGame = () => {
    if (sessionRef.current) {
      try {
        sessionRef.current.close();
      } catch (e) {
        console.error("Error closing session:", e);
      }
      sessionRef.current = null;
    }

    activeSourcesRef.current.forEach(s => {
      try { s.stop(); } catch (e) {}
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsHostSpeaking(false);

    setPersonality(null);
    setCategory('');
    setQuestions([]);
    questionsRef.current = [];
    setGameState({
      currentQuestion: null,
      score: 0,
      questionIndex: 0,
      isGameOver: false,
      history: []
    });
    setConnectionStatus('idle');
    setLoading(false);
  };

  const handleCorrectAnswer = () => {
    setGameState(prev => {
      const qs = questionsRef.current;
      const nextIdx = prev.questionIndex + 1;
      const newScore = prev.score + 100;
      
      if (nextIdx >= qs.length) {
        if (sessionRef.current) {
          sessionRef.current.sendRealtimeInput({
            text: `The user answered correctly! Their score is now ${newScore}. That was the final question! The game is now over. Congratulate the user on completing the game with a final score of ${newScore} and say goodbye. Do NOT ask any more questions.`
          });
        }
        return { ...prev, score: newScore, isGameOver: true };
      }
      const nextQ = qs[nextIdx];
      
      // Update the AI session with new context
      if (sessionRef.current) {
        sessionRef.current.sendRealtimeInput({
          text: `The user answered correctly! Their score is now ${newScore}. Keep hosting. The next question to ask is Question ${nextIdx + 1}: "${nextQ.question}". Correct Answer: "${nextQ.correctAnswer}". Fun fact: "${nextQ.funFact}".`
        });
      }
      
      return {
        ...prev,
        score: newScore,
        questionIndex: nextIdx,
        currentQuestion: nextQ
      };
    });
  };

  const handleNextQuestion = useCallback(() => {
    setGameState(prev => {
      const qs = questionsRef.current;
      const nextIdx = prev.questionIndex + 1;
      if (nextIdx >= qs.length) {
        if (sessionRef.current) {
          sessionRef.current.sendRealtimeInput({
            text: `We are skipping the last question. The game is now over. Congratulate the user on completing the game and say goodbye. Do NOT ask any more questions.`
          });
        }
        return { ...prev, isGameOver: true };
      }
      const nextQ = qs[nextIdx];
      
      // Update the AI session with new context
      if (sessionRef.current) {
        sessionRef.current.sendRealtimeInput({
          text: `We are skipping to Question ${nextIdx + 1}. The question is: "${nextQ.question}". Correct Answer: "${nextQ.correctAnswer}".`
        });
      }
      
      return {
        ...prev,
        questionIndex: nextIdx,
        currentQuestion: nextQ
      };
    });
  }, []);

  const isRtl = language === 'Hebrew' || language === 'Arabic';
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS['English'];

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    localStorage.setItem('trivia_language', lang);
  };

  const handleVoiceChange = (voice: string) => {
    setSelectedVoice(voice);
    localStorage.setItem('trivia_voice', voice);
  };

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen flex flex-col" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <i className="fas fa-brain text-white"></i>
          </div>
          <h2 className="text-2xl font-black tracking-tighter">{t.title}<span className="text-blue-500">{t.subtitle}</span></h2>
        </div>
        
        <div className="flex items-center gap-4">
          {connectionStatus === 'connected' && (
            <div className="flex items-center gap-2 px-3 py-1 bg-green-900/30 text-green-400 rounded-full text-xs font-bold border border-green-800">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              {t.hostOnline}
            </div>
          )}
          {connectionStatus === 'connecting' && (
            <div className="flex items-center gap-2 px-3 py-1 bg-yellow-900/30 text-yellow-400 rounded-full text-xs font-bold border border-yellow-800">
              <i className="fas fa-spinner animate-spin"></i>
              {t.syncing}
            </div>
          )}
          
          <button 
            type="button"
            onClick={() => setShowSettings(true)}
            className="p-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-750 transition-all border border-gray-700 hover:border-gray-600 rounded-xl flex items-center justify-center cursor-pointer shadow-sm"
            title={t.settings || 'Settings'}
          >
            <i className="fas fa-cog text-md"></i>
          </button>
        </div>
      </header>

      {!personality ? (
        <HostSelector 
          onStart={startGame} 
          loading={loading} 
          selectedGlobalLanguage={language}
          onLanguageChange={handleLanguageChange}
        />
      ) : connectionStatus !== 'connected' ? (
        <main className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
          <div className="text-center p-12 bg-gray-800 rounded-3xl border border-gray-700 shadow-2xl animate-pulse max-w-md">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/20 mx-auto mb-6">
              <i className="fas fa-spinner animate-spin text-2xl text-white"></i>
            </div>
            <h3 className="text-2xl font-black text-gray-200 mb-2">{t.connectingHost || 'Connecting to Host...'}</h3>
            <p className="text-sm text-gray-400">
              {t.syncing}
            </p>
          </div>
        </main>
      ) : (
        <main className="flex-1 flex flex-col items-center">
          {gameState.isGameOver ? (
            <div className="text-center p-12 bg-gray-800 rounded-3xl border border-gray-700 shadow-2xl animate-bounce-in">
              <h2 className="text-5xl font-black mb-4">{t.gameOver}</h2>
              <p className="text-2xl text-gray-400 mb-8">{t.finalScore} <span className="text-yellow-400 font-mono">{gameState.score}</span></p>
              <button 
                onClick={resetGame}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all"
              >
                {t.playAgain}
              </button>
            </div>
          ) : (
            <>
              <TriviaBoard 
                question={gameState.currentQuestion}
                score={gameState.score}
                questionIndex={gameState.questionIndex}
                totalQuestions={questions.length}
                isHostSpeaking={isHostSpeaking}
                language={language}
              />
              
               <div className="mt-12 flex gap-4">
                 <button 
                  onClick={handleNextQuestion}
                  className="px-6 py-2 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg text-sm font-semibold transition-all"
                >
                  {t.skipQuestion || 'Skip Question'}
                </button>
              </div>
            </>
          )}
        </main>
      )}

      {showSettings && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative text-start">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
              <i className="fas fa-sliders-h text-blue-500"></i>
              {t.settings}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">
                  {t.voiceSelection}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => handleVoiceChange('default')}
                    className={`w-full text-start px-4 py-3 rounded-xl border text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${
                      selectedVoice === 'default'
                        ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                        : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750'
                    }`}
                  >
                    <span>{t.defaultHostVoice}</span>
                    {selectedVoice === 'default' && <i className="fas fa-check text-blue-500 text-xs"></i>}
                  </button>

                  <div className="text-xs font-bold text-gray-500 mt-2 uppercase tracking-wider">{t.female}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleVoiceChange('Kore')}
                      className={`text-start px-3 py-2.5 rounded-xl border text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${
                        selectedVoice === 'Kore'
                          ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750'
                      }`}
                    >
                      <span>Kore</span>
                      {selectedVoice === 'Kore' && <i className="fas fa-check text-blue-500 text-xs"></i>}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVoiceChange('Aoede')}
                      className={`text-start px-3 py-2.5 rounded-xl border text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${
                        selectedVoice === 'Aoede'
                          ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750'
                      }`}
                    >
                      <span>Aoede</span>
                      {selectedVoice === 'Aoede' && <i className="fas fa-check text-blue-500 text-xs"></i>}
                    </button>
                  </div>

                  <div className="text-xs font-bold text-gray-500 mt-2 uppercase tracking-wider">{t.male}</div>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => handleVoiceChange('Puck')}
                      className={`text-start px-4 py-2.5 rounded-xl border text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${
                        selectedVoice === 'Puck'
                          ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750'
                      }`}
                    >
                      <span>Puck</span>
                      {selectedVoice === 'Puck' && <i className="fas fa-check text-blue-500 text-xs"></i>}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVoiceChange('Charon')}
                      className={`text-start px-4 py-2.5 rounded-xl border text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${
                        selectedVoice === 'Charon'
                          ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750'
                      }`}
                    >
                      <span>Charon</span>
                      {selectedVoice === 'Charon' && <i className="fas fa-check text-blue-500 text-xs"></i>}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVoiceChange('Fenrir')}
                      className={`text-start px-4 py-2.5 rounded-xl border text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${
                        selectedVoice === 'Fenrir'
                          ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750'
                      }`}
                    >
                      <span>Fenrir</span>
                      {selectedVoice === 'Fenrir' && <i className="fas fa-check text-blue-500 text-xs"></i>}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs transition-all text-white shadow-lg shadow-blue-500/20 cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-auto py-8 text-center text-gray-600 text-xs">
        Powered by Gemini Live API & Gemini Search Grounding
      </footer>
    </div>
  );
};

export default App;
