import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { Send, Clock, Play, RotateCcw, ChevronLeft, Shield, Sparkles, Terminal, Cpu, Info, CheckCircle2, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import Editor from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import { io, Socket } from 'socket.io-client';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

interface Message {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface Session {
  id: string;
  type: string;
  domain: string;
  difficulty: string;
  topics: string[];
  messages: Message[];
  questions?: {
    question: {
      id: string;
      title: string;
      problemStatement: string;
      idealAnswer: string;
      keyConcepts: string; 
    }
  }[];
  status: string;
  metadata?: {
    currentQuestionIndex: number;
    totalQuestions: number;
    counterQuestionCount: number;
  };
}

const InterviewSessionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [userInput, setUserInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(2700); // 45 mins
  const [language, setLanguage] = useState<'javascript' | 'python'>('javascript');
  const [code, setCode] = useState<string>('// Start your implementation here...\n\n');
  const [consoleOutput, setConsoleOutput] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'OUTPUT' | 'DEBUG' | 'DESCRIPTION'>('DESCRIPTION');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [partnerTyping, setPartnerTyping] = useState<boolean>(false);
  const [showFinishModal, setShowFinishModal] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastSpokenMsgIdRef = useRef<string | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(true);
  const [micActive, setMicActive] = useState<boolean>(false);
  const [isVoiceActive, setIsVoiceActive] = useState<boolean>(true);

  const {
    supported: recognitionSupported,
    isListening,
    transcript,
    interimTranscript,
    permissionGranted: micPermissionGranted,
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

  // Socket connection effect
  useEffect(() => {
    const token = localStorage.getItem('sis_token');
    socketRef.current = io(import.meta.env.VITE_API_URL || 'http://localhost:5001', {
        auth: { token }
    });

    socketRef.current.on('connect', () => {
        if (id) socketRef.current?.emit('join-session', id);
    });

    socketRef.current.on('user-typing', (data: { userId: string, typing: boolean }) => {
        setPartnerTyping(data.typing);
    });

    return () => {
        socketRef.current?.disconnect();
    };
  }, [id]);

  const startWebcam = useCallback(async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' },
        audio: false
      });
      streamRef.current = mediaStream;
      setStream(mediaStream);
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.warn('Failed to access webcam:', err);
      setCameraActive(false);
    }
  }, []);

  const stopWebcam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setStream(null);
    }
    setCameraActive(false);
  }, []);

  const toggleMic = useCallback(() => {
    if (isListening) {
      stopListening();
      setMicActive(false);
    } else {
      cancelSpeaking();
      resetTranscript();
      startListening();
      setMicActive(true);
    }
  }, [isListening, startListening, stopListening, cancelSpeaking, resetTranscript]);

  // Sync camera stream on mount and clean up on unmount
  useEffect(() => {
    startWebcam();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [startWebcam]);

  // Sync video element stream source object
  useEffect(() => {
    if (cameraActive && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [cameraActive, stream, activeTab]);

  // Sync mic active state
  useEffect(() => {
    setMicActive(isListening);
  }, [isListening]);

  // Auto-play TTS on model message changes
  useEffect(() => {
    if (!isVoiceActive || !session || session.messages.length === 0) return;
    const modelMessages = session.messages.filter(m => m.role === 'model');
    if (modelMessages.length === 0) return;
    const lastMsg = modelMessages[modelMessages.length - 1];
    const lastMsgText = lastMsg.parts?.[0]?.text;
    const msgKey = `${modelMessages.length}-${lastMsgText}`;
    
    if (lastSpokenMsgIdRef.current !== msgKey && lastMsgText) {
      lastSpokenMsgIdRef.current = msgKey;
      
      stopListening();
      speak(lastMsgText, {
        onEnd: () => {
          resetTranscript();
          startListening();
        }
      });
    }
  }, [session?.messages, isVoiceActive, speak, stopListening, startListening, resetTranscript]);

  // Cancel voice when turned off
  useEffect(() => {
    if (!isVoiceActive) {
      cancelSpeaking();
      stopListening();
      lastSpokenMsgIdRef.current = null;
    }
  }, [isVoiceActive, cancelSpeaking, stopListening]);

  // Sync transcription draft to input text box
  useEffect(() => {
    if (isListening) {
      const fullSpeech = (transcript + ' ' + interimTranscript).trim();
      if (fullSpeech) {
        handleTyping(fullSpeech);
      }
    }
  }, [transcript, interimTranscript, isListening]);

  const handleTyping = (text: string) => {
    setUserInput(text);
    if (socketRef.current && id) {
        socketRef.current.emit('typing', { sessionId: id, typing: text.length > 0 });
    }
  };

  const cleanLatex = (text: string): string => {
    let cleaned = text;
    cleaned = cleaned.split('$').join('');
    cleaned = cleaned.split('\\ll').join('<<');
    cleaned = cleaned.split('\\gg').join('>>');
    cleaned = cleaned.split('\\le').join('<=');
    cleaned = cleaned.split('\\ge').join('>=');
    cleaned = cleaned.split('\\times').join('×');
    cleaned = cleaned.split('\\div').join('÷');
    cleaned = cleaned.split('\\ne').join('≠');
    cleaned = cleaned.split('\\approx').join('≈');
    cleaned = cleaned.split('\\sum').join('Σ');
    cleaned = cleaned.split('\\prod').join('Π');
    return cleaned.trim();
  };

  const fetchSession = useCallback(async () => {
    try {
      const res = await client.get<Session>(`/sessions/${id}`);
      let messages = res.data.messages;
      if (typeof messages === 'string') {
          try { messages = JSON.parse(messages); } catch { messages = []; }
      }
      setSession({ ...res.data, messages });
    } catch (error) {
      console.error('Failed to fetch session', error);
      navigate('/dashboard');
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchSession();
    const timer = setInterval(() => setTimeLeft(prev => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [fetchSession]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.messages, isTyping]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || !id || loading) return;

    // Halt speech on message send
    cancelSpeaking();
    stopListening();

    const currentInput = userInput;
    setUserInput('');
    setLoading(true);
    setIsTyping(true);

    if (session) {
        const optimisticMessage: Message = {
            role: 'user',
            parts: [{ text: currentInput }]
        };
        setSession({
            ...session,
            messages: [...(session.messages || []), optimisticMessage]
        });
    }

    try {
      const res = await client.post<Session>(`/sessions/${id}/interact`, { 
        message: currentInput,
        code: code // Pass current code to AI for context
      });
      
      let messages = res.data.messages;
      if (typeof messages === 'string') {
          try { messages = JSON.parse(messages); } catch { messages = []; }
      }
      
      setTimeout(() => {
          setSession({ ...res.data, messages });
          setIsTyping(false);
          setLoading(false);
      }, 800); // Visual breathing room
    } catch (error) {
       console.error('Failed to send message', error);
       setIsTyping(false);
       setLoading(false);
    }
  };

  const handleRunCode = async () => {
    if (loading) return;
    setLoading(true);
    setActiveTab('OUTPUT');
    setConsoleOutput('> Initializing environment...\n> Executing trace...\n\n');
    
    try {
        const res = await client.post(`/sessions/${id}/execute-code`, {
            language,
            code
        });
        
        const { stdout, stderr, time, memory } = res.data;
        let output = '';
        if (stdout) output += stdout + '\n';
        if (stderr) output += 'ERROR: ' + stderr + '\n';
        output += `\n------------------\nExecution Time: ${time?.toFixed(2)}ms\nMemory: ${memory?.toFixed(2)}MB`;
        
        setConsoleOutput(output);
    } catch (error: any) {
        setConsoleOutput(`> Execution failed: ${error.response?.data?.message || error.message}`);
    } finally {
        setLoading(false);
    }
  };

  const handleSubmitInterview = async () => {
    if (!id || loading) return;
    setLoading(true);
    try {
        await client.patch(`/sessions/${id}/status`, { status: 'SUBMITTED' });
        navigate('/dashboard');
    } catch (error) {
        console.error('Failed to submit', error);
    } finally {
        setLoading(false);
    }
  };

  if (!session) return (
    <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Synchronizing Room</p>
    </div>
  );

  const currentQuestion = session.questions?.[session.metadata?.currentQuestionIndex || 0]?.question;

  return (
    <div className="h-screen w-screen bg-[#020617] text-slate-100 flex flex-col overflow-hidden font-sans selection:bg-indigo-500/30">
      {/* Immersive Top Bar */}
      <header className="h-16 bg-slate-950/50 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-8 z-50 shrink-0">
          <div className="flex items-center gap-8">
              <button 
                onClick={() => navigate('/dashboard')}
                className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all group"
              >
                  <ChevronLeft className="group-hover:-translate-x-1 transition-transform" />
              </button>
              
              <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                      <Shield size={14} className="text-indigo-400" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Live Simulation</span>
                  </div>
                  <h1 className="text-sm font-black text-white tracking-tight">Sarah\'s Elite Interview Room</h1>
              </div>

              <div className="h-8 w-px bg-white/5" />

              <div className="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{session.domain}</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-slate-700" />
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{session.difficulty}</span>
              </div>
          </div>

          <div className="flex items-center gap-8">
             <div className="flex flex-col items-end">
                <div className="flex items-center gap-2 text-rose-400">
                    <Clock size={16} />
                    <span className="font-mono font-black text-lg tracking-tight">{formatTime(timeLeft)}</span>
                </div>
                <div className="w-32 h-1 bg-white/5 rounded-full mt-1 overflow-hidden">
                    <motion.div 
                        initial={{ width: '100%' }}
                        animate={{ width: `${(timeLeft / 2700) * 100}%` }}
                        className="h-full bg-rose-500"
                    />
                </div>
             </div>

             <button 
                onClick={() => setShowFinishModal(true)}
                className="bg-white text-slate-950 text-[10px] font-black uppercase tracking-[0.2em] px-8 py-3 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/5"
            >
                Submit Session
            </button>
          </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* LEFT: Conversational Context & Chat */}
        <div className="w-[30%] bg-slate-950/20 flex flex-col border-r border-white/5">
            {/* Tabs */}
            <div className="flex border-b border-white/5 bg-slate-950/40">
                <TabButton 
                    active={activeTab === 'DESCRIPTION'} 
                    onClick={() => setActiveTab('DESCRIPTION')} 
                    icon={<Info size={14} />}
                    label="Description" 
                />
                <TabButton 
                    active={activeTab === 'DEBUG'} 
                    onClick={() => setActiveTab('DEBUG')} 
                    icon={<Terminal size={14} />}
                    label="Console" 
                />
            </div>

            {/* Tab content area */}
            <div className="h-[35%] overflow-y-auto custom-scrollbar border-b border-white/5 relative bg-slate-950/40 p-5">
                <AnimatePresence mode="wait">
                    {activeTab === 'DESCRIPTION' ? (
                        <motion.div 
                            key="desc"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-3"
                        >
                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Active Scenario: {currentQuestion?.title || "Conversing..."}</h4>
                            <div className="text-slate-300 text-xs font-semibold leading-relaxed prose prose-invert max-w-none">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {cleanLatex(currentQuestion?.problemStatement || "The interviewer is ready. Please proceed with your introduction or questions.")}
                                </ReactMarkdown>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div 
                            key="debug"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="font-mono text-xs"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Execution Logs</span>
                                <button onClick={() => setConsoleOutput('')} className="text-[10px] font-black text-indigo-400 hover:text-indigo-300">CLEAR</button>
                            </div>
                            <pre className="text-slate-350 whitespace-pre-wrap leading-relaxed bg-black/40 p-4 rounded-xl border border-white/5 min-h-[120px]">
                                {consoleOutput || "No logs detected. Run code to initialize debug stream."}
                            </pre>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Chat Interaction - Always visible and immersive */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                    {session.messages.map((msg, idx) => (
                        <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            key={idx} 
                            className={`flex ${msg.role === 'model' ? 'justify-start' : 'justify-end'}`}
                        >
                            <div className={`max-w-[85%] p-3.5 rounded-2xl ${
                                msg.role === 'model' 
                                ? 'bg-white/5 border border-white/10 text-slate-200 rounded-bl-none' 
                                : 'bg-indigo-600 text-white rounded-br-none shadow-lg shadow-indigo-600/20'
                            }`}>
                                {msg.role === 'model' && (
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center text-[8px] font-black">S</div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Sarah</span>
                                    </div>
                                )}
                                <div className="text-xs font-medium leading-relaxed">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {cleanLatex(msg.parts[0].text)}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    {partnerTyping && (
                        <div className="flex justify-start">
                             <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-bl-none">
                                <div className="flex items-center gap-2">
                                    <div className="flex gap-1">
                                        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                                        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                                        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Sarah is typing</span>
                                </div>
                             </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>
                
                <div className="p-4 bg-slate-950/40 border-t border-white/5">
                    <div className="relative group">
                        <textarea
                            ref={inputRef}
                            value={userInput}
                            onChange={(e) => handleTyping(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                            placeholder="Respond to Sarah..."
                            className="w-full bg-white/5 border border-white/10 rounded-2xl p-3 pr-14 text-xs font-medium placeholder:text-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/[0.08] transition-all resize-none h-12 overflow-hidden"
                        />
                        <button 
                            onClick={handleSendMessage}
                            disabled={loading || !userInput.trim()}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white text-slate-950 rounded-xl hover:scale-105 disabled:opacity-30 disabled:scale-100 transition-all shadow-xl active:scale-95"
                        >
                            <Send size={14} className="stroke-[2.5]" />
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {/* MIDDLE: Face-to-Face Video feeds (Sarah & Candidate) */}
        <div className="w-[28%] bg-slate-950/40 flex flex-col border-r border-white/5 p-6 justify-between overflow-y-auto custom-scrollbar">
            {/* Sarah Profile Visualizer */}
            <div className="glass-card p-6 border border-white/5 rounded-3xl bg-white/[0.01] flex flex-col items-center text-center space-y-4">
                <div className="relative">
                    {isSpeaking && (
                        <>
                            <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping" />
                            <div className="absolute -inset-2 rounded-full border border-indigo-500/30 animate-pulse" />
                        </>
                    )}
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-indigo-500/20 border-2 border-white/10 relative z-10 overflow-hidden">
                        <Sparkles size={28} className={isSpeaking ? 'animate-bounce text-indigo-200' : 'text-white'} />
                    </div>
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
                </div>

                <div className="space-y-1">
                    <h3 className="text-sm font-black text-white tracking-tight">Sarah</h3>
                    <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Elite Tech Interviewer</p>
                </div>

                {isSpeaking && (
                    <div className="flex items-center gap-1 h-4 justify-center">
                        <div className="w-0.5 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '0.9s' }} />
                        <div className="w-0.5 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '0.7s' }} />
                        <div className="w-0.5 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '1.1s' }} />
                        <div className="w-0.5 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '0.8s' }} />
                        <div className="w-0.5 bg-indigo-400 h-full rounded-full audio-bar" style={{ animationDuration: '1.0s' }} />
                    </div>
                )}
            </div>

            {/* Candidate Video Feed Panel */}
            <div className="glass-card border border-white/5 rounded-3xl bg-white/[0.01] overflow-hidden relative flex-1 min-h-[200px] my-6 flex items-center justify-center bg-slate-900/40">
                {cameraActive && stream ? (
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover rounded-3xl absolute inset-0 transform -scale-x-100"
                    />
                ) : (
                    <div className="flex flex-col items-center text-center space-y-2 z-10 text-slate-500 p-3">
                        <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                            <MicOff size={16} className="text-slate-600" />
                        </div>
                        <div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Camera Off</p>
                            <p className="text-[8px] font-bold text-slate-600 mt-1">Enable webcam to start face-to-face mode</p>
                        </div>
                    </div>
                )}

                {/* Overlay when mic is active */}
                {micActive && (
                    <div className="absolute top-4 right-4 z-20 flex items-center gap-1 h-3 shrink-0 bg-slate-950/65 px-2.5 py-1 rounded-full border border-emerald-500/20 shadow-lg">
                        <div className="w-0.5 bg-emerald-400 h-full rounded-full audio-bar" style={{ animationDuration: '0.6s' }} />
                        <div className="w-0.5 bg-emerald-400 h-full rounded-full audio-bar" style={{ animationDuration: '0.9s' }} />
                        <div className="w-0.5 bg-emerald-400 h-full rounded-full audio-bar" style={{ animationDuration: '0.5s' }} />
                    </div>
                )}
            </div>

            {/* Controls and Transcript */}
            <div className="space-y-4">
                {/* Interview Media Toolbar */}
                <div className="flex items-center justify-between gap-4 px-2">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={cameraActive ? stopWebcam : startWebcam}
                            className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 ${
                                cameraActive 
                                ? 'bg-indigo-550/15 text-indigo-400 border border-indigo-500/20' 
                                : 'bg-white/5 text-slate-500 border border-white/5 hover:text-slate-350'
                            }`}
                        >
                            {cameraActive ? 'Camera Active' : 'Enable Camera'}
                        </button>

                        <button
                            onClick={toggleMic}
                            disabled={!recognitionSupported}
                            className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 ${
                                micActive 
                                ? 'bg-emerald-600 text-white animate-pulse-voice shadow-lg shadow-emerald-600/20' 
                                : 'bg-white/5 text-slate-500 border border-white/5 hover:text-slate-355'
                            }`}
                        >
                            {micActive ? <Mic size={10} /> : <MicOff size={10} />}
                            {micActive ? 'Listening...' : 'Muted'}
                        </button>
                    </div>

                    {micPermissionGranted === false && (
                        <span className="text-[7px] font-black text-rose-400 uppercase tracking-widest">Mic Blocked</span>
                    )}

                    <button
                        onClick={() => setIsVoiceActive(prev => !prev)}
                        disabled={!synthesisSupported}
                        className={`p-2 rounded-xl border transition-all ${
                            isVoiceActive 
                            ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500/25' 
                            : 'bg-white/5 text-slate-500 border-white/5 hover:text-slate-350'
                        }`}
                        title="Mute / Unmute Sarah's Voice"
                    >
                        {isVoiceActive ? <Volume2 size={12} /> : <VolumeX size={12} />}
                    </button>
                </div>

                {/* Live Voice Transcript Banner */}
                {micActive && (userInput.trim() || interimTranscript.trim()) && (
                    <div className="p-3 bg-black/25 rounded-2xl border border-emerald-500/15">
                        <span className="text-[7px] font-black uppercase tracking-widest text-slate-500 block mb-1">Live Dictation:</span>
                        <p className="text-[10px] font-bold text-emerald-350 italic max-h-16 overflow-y-auto custom-scrollbar leading-relaxed">
                            {userInput || interimTranscript}
                        </p>
                    </div>
                )}
            </div>
        </div>

        {/* RIGHT: High-Performance Editor */}
        <div className="flex-1 flex flex-col bg-slate-950 relative">
            <div className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-black/20">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                        <Cpu size={14} className="text-slate-500" />
                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">{language} 3.11</span>
                    </div>
                    <button 
                        onClick={() => setLanguage(l => l === 'javascript' ? 'python' : 'javascript')}
                        className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-300"
                    >
                        Switch Language
                    </button>
                </div>

                <div className="flex items-center gap-4">
                    <button onClick={() => setCode('')} className="p-2 text-slate-500 hover:text-white transition-colors">
                        <RotateCcw size={16} />
                    </button>
                    <button 
                        onClick={handleRunCode}
                        className="flex items-center gap-3 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-indigo-600/20 active:scale-95"
                    >
                        <Play size={12} className="fill-current" />
                        Execute Trace
                    </button>
                </div>
            </div>

            <div className="flex-1 relative">
                <Editor
                    height="100%"
                    theme="vs-dark"
                    language={language}
                    value={code}
                    onChange={(v) => setCode(v || '')}
                    options={{
                        fontSize: 15,
                        fontFamily: "'JetBrains Mono', monospace",
                        minimap: { enabled: false },
                        padding: { top: 30, bottom: 30 },
                        lineNumbers: 'on',
                        renderLineHighlight: 'all',
                        cursorBlinking: 'smooth',
                        smoothScrolling: true,
                        scrollbar: { vertical: 'hidden' }
                    }}
                    beforeMount={(monaco) => {
                        monaco.editor.defineTheme('interview-dark', {
                            base: 'vs-dark',
                            inherit: true,
                            rules: [],
                            colors: { 'editor.background': '#020617' }
                        });
                    }}
                    onMount={(_, monaco) => monaco.editor.setTheme('interview-dark')}
                />
            </div>
        </div>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showFinishModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowFinishModal(false)}
                    className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" 
                />
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative w-full max-w-md glass-panel p-10 rounded-[2.5rem] border border-white/10 bg-slate-900 shadow-2xl"
                >
                    <div className="flex flex-col items-center text-center space-y-6">
                        <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center border border-indigo-500/20 shadow-inner">
                            <CheckCircle2 size={40} className="text-indigo-400" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-3xl font-black text-white tracking-tighter">Submit Interview?</h2>
                            <p className="text-slate-400 font-medium">Sarah will now evaluate your performance and generate your feedback report. This cannot be undone.</p>
                        </div>
                        <div className="flex gap-4 w-full pt-4">
                            <button 
                                onClick={() => setShowFinishModal(false)}
                                className="flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleSubmitInterview}
                                className="flex-1 py-4 bg-white text-slate-950 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:scale-105 transition-all shadow-xl shadow-white/5"
                            >
                                {loading ? 'Processing...' : 'Confirm Submission'}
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

const TabButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
    <button 
        onClick={onClick}
        className={`flex-1 flex items-center justify-center gap-2 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative ${
            active ? 'text-white bg-white/5' : 'text-slate-500 hover:text-slate-300'
        }`}
    >
        {icon}
        {label}
        {active && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />}
    </button>
);

export default InterviewSessionPage;
