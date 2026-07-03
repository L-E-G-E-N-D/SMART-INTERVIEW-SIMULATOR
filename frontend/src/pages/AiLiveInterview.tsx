import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { Send, ChevronLeft, Shield, AlertCircle, CheckCircle2, Clock, HelpCircle, Mic, MicOff, Radio, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

interface Message {
  id: string;
  sender: 'AI' | 'USER';
  message: string;
  timestamp: string;
  evaluationQuality?: string;
  feedback?: string;
  score?: number;
}

interface Session {
  id: string;
  role: string;
  difficulty: string;
  status: string;
  startedAt: string;
  messages: Message[];
}

const AiLiveInterview: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [userInput, setUserInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isEnding, setIsEnding] = useState<boolean>(false);
  const [showEndModal, setShowEndModal] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(1800); // 30 minutes
  const chatEndRef = useRef<HTMLDivElement>(null);
  const lastSpokenMsgIdRef = useRef<string | null>(null);

  const [isVoiceMode, setIsVoiceMode] = useState<boolean>(false);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);

  const {
    supported: recognitionSupported,
    isListening,
    transcript,
    interimTranscript,
    error: recognitionError,
    permissionGranted,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const {
    supported: synthesisSupported,
    isSpeaking,
    speak,
    cancel: cancelSpeaking,
  } = useSpeechSynthesis();

  // Cancel voice operations if voice mode is disabled
  useEffect(() => {
    if (!isVoiceMode) {
      cancelSpeaking();
      stopListening();
      lastSpokenMsgIdRef.current = null;
    }
  }, [isVoiceMode, cancelSpeaking, stopListening]);

  // Handle TTS and STT state sync when new questions arrive
  useEffect(() => {
    if (!isVoiceMode || !session || session.messages.length === 0) return;
    const lastMsg = session.messages[session.messages.length - 1];
    
    if (lastMsg.sender === 'AI' && lastMsg.id !== lastSpokenMsgIdRef.current) {
      lastSpokenMsgIdRef.current = lastMsg.id;
      
      // Stop listening while AI is talking
      stopListening();
      
      speak(lastMsg.message, {
        onEnd: () => {
          if (autoAdvance) {
            resetTranscript();
            startListening();
          }
        }
      });
    }
  }, [session?.messages, isVoiceMode, autoAdvance, speak, stopListening, startListening, resetTranscript]);

  // Sync transcription to userInput textarea in real-time
  useEffect(() => {
    if (isVoiceMode && isListening) {
      const fullSpeechText = (transcript + ' ' + interimTranscript).trim();
      if (fullSpeechText) {
        setUserInput(fullSpeechText);
      }
    }
  }, [transcript, interimTranscript, isVoiceMode, isListening]);

  const fetchSession = useCallback(async () => {
    try {
      const res = await client.get<Session>(`/interview/${sessionId}`);
      setSession(res.data);
    } catch (error) {
      console.error('Failed to fetch session', error);
      navigate('/interview/ai/dashboard');
    }
  }, [sessionId, navigate]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.messages, loading]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || !sessionId || loading) return;

    // Terminate synthesis and recognition before sending
    cancelSpeaking();
    stopListening();

    const currentInput = userInput;
    setUserInput('');
    setLoading(true);

    // Optimistically update the UI
    if (session) {
      const optimisticMsg: Message = {
        id: Math.random().toString(),
        sender: 'USER',
        message: currentInput,
        timestamp: new Date().toISOString(),
      };
      setSession({
        ...session,
        messages: [...session.messages, optimisticMsg],
      });
    }

    try {
      await client.post<{ nextQuestion: string; difficultyLevel: string; feedback: string }>(
        '/interview/answer',
        {
          sessionId,
          answer: currentInput,
        }
      );

      // Re-fetch the session to get the persisted database messages
      await fetchSession();
    } catch (error) {
      console.error('Failed to submit answer', error);
      alert('Failed to send answer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEndInterview = async () => {
    if (isEnding || !sessionId) return;
    setIsEnding(true);
    try {
      await client.post('/interview/end', { sessionId });
      navigate(`/interview/ai/report/${sessionId}`);
    } catch (error) {
      console.error('Failed to end interview', error);
      alert('Failed to end the interview cleanly. Please try again.');
    } finally {
      setIsEnding(false);
      setShowEndModal(false);
    }
  };

  if (!session) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center space-y-4 text-slate-100">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">
          Synchronizing Interview Room
        </p>
      </div>
    );
  }

  // Calculate Turn: count USER messages + 1
  const turnCount = session.messages.filter((m) => m.sender === 'USER').length + 1;

  return (
    <div className="h-screen w-screen bg-[#020617] text-slate-100 flex flex-col overflow-hidden font-sans selection:bg-indigo-500/30">
      {/* Immersive Top Bar */}
      <header className="h-16 bg-slate-950/50 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-8 z-50 shrink-0">
        <div className="flex items-center gap-8">
          <button
            onClick={() => navigate('/interview/ai/dashboard')}
            className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all group"
          >
            <ChevronLeft className="group-hover:-translate-x-1 transition-transform" />
          </button>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-indigo-400" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                AI Adaptive Interview
              </span>
            </div>
            <h1 className="text-sm font-black text-white tracking-tight">Sarah (Senior Tech Interviewer)</h1>
          </div>

          <div className="h-8 w-px bg-white/5" />

          <div className="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
              {session.role}
            </span>
            <div className="w-1 h-1 rounded-full bg-slate-750" />
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">
              Level: {session.difficulty}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Voice Mode Header Controls */}
          {synthesisSupported && recognitionSupported && (
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
              <button
                onClick={() => setIsVoiceMode(prev => !prev)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                  isVoiceMode 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
                title="Toggle Voice Interview Mode"
              >
                {isVoiceMode ? <Mic size={14} className="animate-pulse" /> : <MicOff size={14} />}
                Voice Mode
              </button>
              
              {isVoiceMode && (
                <button
                  onClick={() => setAutoAdvance(prev => !prev)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                    autoAdvance 
                      ? 'text-indigo-400 bg-indigo-500/10' 
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                  title="Automatically capture and submit your answers"
                >
                  <Radio size={12} className={autoAdvance ? 'animate-pulse' : ''} />
                  Auto-Talk
                </button>
              )}
            </div>
          )}

          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2 text-rose-400">
              <Clock size={16} />
              <span className="font-mono font-black text-lg tracking-tight">{formatTime(timeLeft)}</span>
            </div>
          </div>

          <button
            onClick={() => setShowEndModal(true)}
            className="bg-white text-slate-950 text-[10px] font-black uppercase tracking-[0.2em] px-8 py-3 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/5"
          >
            End Interview
          </button>
        </div>
      </header>

      {/* Main chat layout */}
      <main className="flex-1 flex overflow-hidden justify-center bg-slate-950">
        {/* Left Status sidebar */}
        <div className="w-72 border-r border-white/5 bg-slate-950 p-6 flex flex-col justify-between shrink-0">
          <div className="space-y-6">
            <div className="glass-card p-6 border border-white/5 rounded-2xl bg-white/[0.01]">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">
                Interview Progress
              </h3>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-black text-white">{turnCount}</span>
                <span className="text-slate-500 font-bold text-sm mb-1">/ adaptive questions</span>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold mt-2">
                Difficulty adjusts automatically based on accuracy.
              </p>
            </div>

            <div className="glass-card p-6 border border-white/5 rounded-2xl bg-white/[0.01] space-y-4">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                Current Engine State
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Active Persona</span>
                  <span className="font-bold text-white">Sarah</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Dynamic Difficulty</span>
                  <span className="font-black text-indigo-400 uppercase">{session.difficulty}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Status</span>
                  <span className="text-emerald-400 font-bold">Connected</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest text-center">
            Zero-Link Policy Enforced
          </div>
        </div>

        {/* Chat Feed Panel */}
        <div className="flex-1 max-w-4xl flex flex-col h-full bg-slate-900/10 overflow-hidden">
          {isVoiceMode && (
            <div className="m-6 mb-2 p-6 rounded-3xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-transparent border border-indigo-500/25 shadow-2xl relative overflow-hidden shrink-0">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl"></div>
              <div className="flex items-center justify-between gap-6 relative z-10">
                <div className="flex items-center gap-4">
                  {/* Bouncing Audio Visualizer */}
                  <div className="flex items-center gap-1 h-8 w-12 shrink-0">
                    {isSpeaking ? (
                      <>
                        <div className="w-1 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '0.9s' }} />
                        <div className="w-1 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '0.7s' }} />
                        <div className="w-1 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '1.1s' }} />
                        <div className="w-1 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '0.8s' }} />
                        <div className="w-1 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '1.0s' }} />
                      </>
                    ) : isListening ? (
                      <>
                        <div className="w-1 bg-emerald-400 h-full rounded-full audio-bar animate-pulse-voice" style={{ animationDuration: '0.6s' }} />
                        <div className="w-1 bg-emerald-400 h-full rounded-full audio-bar animate-pulse-voice" style={{ animationDuration: '0.8s' }} />
                        <div className="w-1 bg-emerald-400 h-full rounded-full audio-bar animate-pulse-voice" style={{ animationDuration: '0.5s' }} />
                        <div className="w-1 bg-emerald-400 h-full rounded-full audio-bar animate-pulse-voice" style={{ animationDuration: '0.9s' }} />
                        <div className="w-1 bg-emerald-400 h-full rounded-full audio-bar animate-pulse-voice" style={{ animationDuration: '0.7s' }} />
                      </>
                    ) : (
                      <>
                        <div className="w-1 bg-slate-700 h-3 rounded-full" />
                        <div className="w-1 bg-slate-700 h-3 rounded-full" />
                        <div className="w-1 bg-slate-700 h-3 rounded-full" />
                        <div className="w-1 bg-slate-700 h-3 rounded-full" />
                        <div className="w-1 bg-slate-700 h-3 rounded-full" />
                      </>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-black text-white tracking-tight uppercase">
                      {isSpeaking ? "Sarah is speaking..." : isListening ? "Listening to your answer..." : "Voice Control Active"}
                    </h4>
                    <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mt-0.5">
                      {isSpeaking ? "Vocalizing question" : isListening ? "Speak clearly into your microphone" : "Mic is currently muted"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Recording control buttons */}
                  {isListening ? (
                    <button
                      onClick={stopListening}
                      className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-lg shadow-rose-600/20"
                    >
                      Mute Mic
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        cancelSpeaking();
                        resetTranscript();
                        startListening();
                      }}
                      disabled={isSpeaking || loading}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:scale-100 text-white text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-600/20"
                    >
                      Talk Now
                    </button>
                  )}

                  {isSpeaking && (
                    <button
                      onClick={cancelSpeaking}
                      className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-350 hover:text-white transition-all"
                      title="Skip voice reading"
                    >
                      <VolumeX size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic Live Transcript Preview in Speech Mode */}
              {isListening && (userInput.trim() || interimTranscript.trim()) && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 block mb-1.5">Live STT Transcript Preview:</span>
                  <p className="text-xs font-semibold text-emerald-300 italic bg-black/20 p-3 rounded-xl border border-emerald-500/10 leading-relaxed max-h-24 overflow-y-auto custom-scrollbar">
                    {userInput || interimTranscript}
                  </p>
                </div>
              )}
              
              {(recognitionError || permissionGranted === false) && (
                <div className="mt-3 text-rose-405 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle size={12} />
                  Status Alert: {permissionGranted === false || recognitionError === 'not-allowed' ? 'Microphone Permission Blocked' : recognitionError}
                </div>
              )}
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-8 pt-4 space-y-6 custom-scrollbar">
            {session.messages.map((msg, idx) => (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                key={msg.id || idx}
                className={`flex ${msg.sender === 'AI' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] p-5 rounded-2xl ${
                    msg.sender === 'AI'
                      ? 'bg-white/5 border border-white/10 text-slate-200 rounded-bl-none'
                      : 'bg-indigo-600 text-white rounded-br-none shadow-lg shadow-indigo-600/20'
                  }`}
                >
                  {msg.sender === 'AI' && (
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center text-[8px] font-black text-white">
                        AI
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
                        Sarah
                      </span>
                    </div>
                  )}
                  <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                  
                  {msg.sender === 'USER' && (msg.evaluationQuality || msg.feedback) && (
                    <div className="mt-4 pt-3 border-t border-white/10 text-xs space-y-2 text-indigo-100">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-[9px] uppercase tracking-wider text-indigo-200">
                            Assessment:
                          </span>
                          <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            msg.evaluationQuality === 'STRONG' ? 'bg-emerald-500/20 text-emerald-350 border border-emerald-500/30' :
                            msg.evaluationQuality === 'PARTIAL' ? 'bg-amber-500/20 text-amber-350 border border-amber-500/30' :
                            msg.evaluationQuality === 'VAGUE' ? 'bg-orange-500/20 text-orange-350 border border-orange-500/30' :
                            'bg-rose-500/20 text-rose-350 border border-rose-500/30'
                          }`}>
                            {msg.evaluationQuality === 'STRONG' && <CheckCircle2 size={10} className="stroke-[3]" />}
                            {msg.evaluationQuality === 'PARTIAL' && <CheckCircle2 size={10} className="text-amber-350" />}
                            {msg.evaluationQuality === 'VAGUE' && <HelpCircle size={10} className="text-orange-350" />}
                            {msg.evaluationQuality === 'INCORRECT' && <AlertCircle size={10} className="text-rose-350" />}
                            {msg.evaluationQuality}
                          </span>
                        </div>
                        {msg.score !== undefined && msg.score !== null && (
                          <span className="text-[10px] font-bold text-slate-350">
                            Score: <span className="text-indigo-200 font-extrabold">{msg.score}%</span>
                          </span>
                        )}
                      </div>
                      {msg.feedback && (
                        <p className="italic text-slate-200 font-medium bg-black/25 p-2.5 rounded-xl border border-white/5">
                          "{msg.feedback}"
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/10 p-5 rounded-2xl rounded-bl-none max-w-[85%]">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 0.6 }}
                        className="w-1.5 h-1.5 bg-indigo-400 rounded-full"
                      />
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                        className="w-1.5 h-1.5 bg-indigo-400 rounded-full"
                      />
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                        className="w-1.5 h-1.5 bg-indigo-400 rounded-full"
                      />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">
                      Sarah is evaluating your response
                    </span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Interactive input bar */}
          <div className="p-6 bg-slate-950/40 border-t border-white/5 shrink-0">
            <div className="relative group max-w-4xl mx-auto">
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={loading}
                placeholder="Type your response here... (Press Enter to submit)"
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pr-16 text-sm font-medium placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/[0.08] transition-all resize-none h-16 custom-scrollbar disabled:opacity-50"
              />
              <button
                onClick={handleSendMessage}
                disabled={loading || !userInput.trim()}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 bg-white text-slate-950 rounded-xl hover:scale-105 disabled:opacity-30 disabled:scale-100 transition-all shadow-xl active:scale-95"
              >
                <Send size={16} className="stroke-[2.5]" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showEndModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-panel p-10 rounded-[2.5rem] border border-white/10 bg-slate-900 shadow-2xl"
            >
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center border border-rose-500/20 shadow-inner">
                  <AlertCircle size={40} className="text-rose-400" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-3xl font-black text-white tracking-tighter">End Interview?</h2>
                  <p className="text-slate-400 font-medium">
                    This will compile all answers submitted so far and generate your final performance report. You cannot resume this interview.
                  </p>
                </div>
                <div className="flex gap-4 w-full pt-4">
                  <button
                    onClick={() => setShowEndModal(false)}
                    className="flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleEndInterview}
                    disabled={isEnding}
                    className="flex-1 py-4 bg-white text-slate-950 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:scale-105 transition-all shadow-xl shadow-white/5"
                  >
                    {isEnding ? 'Analyzing...' : 'Yes, Complete'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.1); }
      `}</style>
    </div>
  );
};

export default AiLiveInterview;
