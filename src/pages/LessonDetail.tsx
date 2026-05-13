import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MessageCircle, X, Send, BookOpen, Video, Headphones, Link2 } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';
import { useProfile } from '../context/ProfileContext';
import { useGeminiKnowledge } from '../hooks/useGeminiKnowledge';
import { ai, buildSystemPrompt } from '../lib/gemini';
import Markdown from 'react-markdown';

export function LessonDetail() {
  const navigate = useNavigate();
  const { chapterId } = useParams();
  const { profile, completeChallenge } = useProfile();
  const { getAulaById, isLoading } = useGeminiKnowledge(profile);

  const [mode, setMode] = useState<'teoria' | 'quiz'>('teoria');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);

  // Chat Overlay state
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user'|'finn', text:string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const lesson = getAulaById(chapterId || '');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatLoading, showChat]);

  // fallback while loading or if not found
  if (isLoading || !lesson) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex items-center justify-center bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
           <div className="text-center p-8 opacity-50 flex flex-col items-center gap-4">
             <div className="animate-spin text-primary w-8 h-8 rounded-full border-4 border-primary border-t-transparent"></div>
             <p className="text-sm font-medium">Buscando conteúdo da aula...</p>
           </div>
        </div>
      </div>
    );
  }

  const isAlreadyCompleted = profile.gamification?.completedChallenges?.includes(lesson.id) || false;

  const handleAnswer = (idx: number) => {
    if (showFeedback) return;
    setSelectedAnswer(idx);
    setShowFeedback(true);
    
    // Check answer
    const currentQ = lesson.quiz?.[currentQuestionIndex];
    if (currentQ && idx === currentQ.indexCorreta) {
      setScore(s => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < (lesson.quiz?.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
    } else {
      // Finished quiz
      const totalQuestions = lesson.quiz?.length || 1;
      const passRate = score / totalQuestions;
      if (passRate >= 0.7 || totalQuestions === 0) {
        completeChallenge(lesson.id, lesson.xp, lesson.titulo);
        setTimeout(() => {
          navigate('/knowledge');
        }, 3000);
      } else {
        // Failed, restart
        setCurrentQuestionIndex(0);
        setSelectedAnswer(null);
        setShowFeedback(false);
        setScore(0);
      }
    }
  };

  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return;
    const userText = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', text: userText }]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const prompt = `
Contexto: O usuário está na tela detalhada da aula da trilha de conhecimento do aplicativo Aman.
Aula atual: "${lesson.titulo}"
Descrição da aula: "${lesson.descricao}"
Pergunta do usuário: "${userText}"

Você é o Finn. Responda como o mentor financeiro baseando-se EXATAMENTE no tema dessa aula, de forma rápida, super objetiva e engajadora. Não perca tempo com saudações longas, vá direto ao ponto e ajude o usuário com sua dúvida no contexto que ele está lendo. Responda em no máximo 2 parágrafos pequenos.
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });

      setChatMessages(prev => [...prev, { role: 'finn', text: result.text || 'Ops, me perdi aqui. Pode repetir?' }]);
    } catch(e) {
      setChatMessages(prev => [...prev, { role: 'finn', text: 'Estou sem conexão agora para te responder, mas continue a aula!' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const getMediaIcon = (tipo: string) => {
    const t = tipo.toLowerCase();
    if (t.includes('livro')) return <BookOpen size={16} />;
    if (t.includes('video') || t.includes('vídeo') || t.includes('youtube')) return <Video size={16} />;
    if (t.includes('podcast') || t.includes('áudio')) return <Headphones size={16} />;
    return <Link2 size={16} />;
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center gap-3 px-5 pt-6 pb-4 border-b border-border animate-slide-down shrink-0">
          <button 
            onClick={() => mode === 'quiz' ? setMode('teoria') : navigate('/knowledge')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-sm font-bold text-secondary leading-tight line-clamp-1">{mode === 'quiz' ? 'Quiz de Validação' : lesson.titulo}</h1>
            <span className="bg-primary/10 text-primary text-[10px] font-bold rounded-full px-2 py-0.5 inline-block mt-1">
              {lesson.xp} XP
            </span>
          </div>
        </header>

        {mode === 'teoria' ? (
          <div className="flex-1 overflow-y-auto scrollbar-hide pb-32 px-5 pt-4 content-area relative">
            {/* Intro Card */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-primary/5 border border-primary/10 mb-6 animate-pop-in">
              <div className="shrink-0">
                <FinnMascot expression="thinking" size={52} animate={true} hideBubble={true} />
              </div>
              <p className="text-sm font-medium text-secondary leading-snug">
                {lesson.descricao}
              </p>
            </div>

            {/* Contextual Example */}
            <div className="mb-6 animate-pop-in" style={{ animationDelay: '0.05s' }}>
              <div className="bg-primary/5 border-l-4 border-primary rounded-r-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-bold bg-primary/10 text-primary rounded-full px-2 py-0.5 uppercase tracking-wider">
                    Situação Prática
                  </span>
                </div>
                <p className="text-sm text-secondary leading-relaxed font-medium">
                  {lesson.exemploPratico}
                </p>
              </div>
            </div>

            {/* Content Blocks */}
            <div className="space-y-6 animate-slide-left" style={{ animationDelay: '0.1s' }}>
              {lesson.topicos.map((topico, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-xl flex items-center justify-center shrink-0 border border-primary/20 shadow-sm">
                    {topico.iconeEmoji}
                  </div>
                  <div>
                    <h3 className="font-bold text-secondary mb-1">{topico.titulo}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {topico.texto}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Sugestões de Aprofundamento */}
            {lesson.sugestoes && lesson.sugestoes.length > 0 && (
              <div className="mt-8 pt-6 border-t border-border animate-pop-in" style={{ animationDelay: '0.2s' }}>
                <h3 className="text-sm font-bold text-secondary mb-4 flex items-center gap-2">
                  <BookOpen size={16} className="text-primary" />
                  Aprofundar conhecimento
                </h3>
                <div className="space-y-3">
                  {lesson.sugestoes.map((sugestao, idx) => (
                    <div key={idx} className="p-3 bg-muted/50 rounded-xl border border-border/50 flex gap-3 items-start">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                        {getMediaIcon(sugestao.tipo)}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-secondary mb-0.5">{sugestao.titulo}</h4>
                        <p className="text-[10px] text-muted-foreground leading-snug">{sugestao.descricao}</p>
                        <span className="text-[9px] font-medium bg-background border border-border px-1.5 py-0.5 rounded uppercase tracking-wider inline-block mt-1.5 opacity-60">
                          {sugestao.tipo}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto scrollbar-hide pb-32 px-5 pt-6 animate-fade-in">
            {lesson.quiz && lesson.quiz.length > 0 ? (
              (() => {
                const isFinished = currentQuestionIndex >= lesson.quiz.length;
                if (isFinished) {
                  const passRate = score / lesson.quiz.length;
                  const passed = passRate >= 0.7;
                  return (
                    <div className="flex flex-col items-center justify-center text-center h-full gap-4 mt-12 animate-pop-in">
                      <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-2 ${passed ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'}`}>
                        {passed ? <CheckCircle2 size={40} /> : <X size={40} />}
                      </div>
                      <h2 className="text-2xl font-bold text-secondary">{passed ? 'Muito bem!' : 'Quase lá...'}</h2>
                      <p className="text-sm text-muted-foreground">
                        Você acertou {score} de {lesson.quiz.length} perguntas ({Math.round(passRate * 100)}%).
                      </p>
                      {!passed && (
                        <p className="text-sm font-bold text-amber-600 mt-2 bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
                          É necessário acertar pelo menos 70% para completar. Vamos revisar o conteúdo e tentar de novo?
                        </p>
                      )}
                      
                      <div className="w-full mt-8">
                         <button 
                            onClick={handleNextQuestion}
                            className={`w-full py-4 rounded-xl font-bold text-sm shadow-md transition-all active:scale-95 ${passed ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}
                          >
                            {passed ? 'Coletar XP e Voltar' : 'Tentar Novamente'}
                          </button>
                      </div>
                    </div>
                  )
                }

                const currentQ = lesson.quiz[currentQuestionIndex];
                return (
                  <div key={currentQuestionIndex} className="animate-slide-left">
                    <div className="text-[10px] font-bold text-muted-foreground mb-4 uppercase tracking-wider">
                      Pergunta {currentQuestionIndex + 1} de {lesson.quiz.length}
                    </div>
                    <h3 className="text-lg font-bold text-secondary mb-6 leading-snug">
                      {currentQ.pergunta}
                    </h3>
                    
                    <div className="space-y-3">
                      {currentQ.opcoes.map((opcao, idx) => {
                        let btnClass = "bg-muted/30 border border-border text-secondary hover:bg-muted/80";
                        if (showFeedback) {
                          if (idx === currentQ.indexCorreta) btnClass = "bg-success/10 border-success/50 text-success";
                          else if (idx === selectedAnswer) btnClass = "bg-destructive/10 border-destructive/50 text-destructive";
                          else btnClass = "opacity-50 border-transparent bg-transparent text-muted-foreground";
                        } else if (selectedAnswer === idx) {
                          btnClass = "bg-primary/20 border-primary text-primary";
                        }
                        
                        return (
                          <button 
                            key={idx}
                            onClick={() => handleAnswer(idx)}
                            disabled={showFeedback}
                            className={`w-full text-left p-4 rounded-xl text-sm transition-all duration-300 font-medium disabled:cursor-default ${btnClass}`}
                          >
                            {opcao}
                          </button>
                        );
                      })}
                    </div>
                    
                    {showFeedback && (
                      <div className={`mt-6 p-4 rounded-xl text-sm animate-pop-in ${
                        selectedAnswer === currentQ.indexCorreta 
                          ? 'bg-success/10 text-success-foreground border border-success/20' 
                          : 'bg-destructive/10 text-destructive-foreground border border-destructive/20'
                        }`}
                      >
                        <div className="font-bold flex items-center gap-2 mb-1">
                           {selectedAnswer === currentQ.indexCorreta ? <CheckCircle2 size={16} /> : <X size={16} />}
                           {selectedAnswer === currentQ.indexCorreta ? 'Exato!' : 'Hum, não foi dessa vez.'}
                        </div>
                        <p className="opacity-90 leading-relaxed font-medium">
                          {selectedAnswer === currentQ.indexCorreta ? currentQ.mensagemAcerto : currentQ.mensagemErro}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()
            ) : (
               <div className="text-center p-8 opacity-50 flex flex-col items-center gap-4">
                  <p className="text-sm font-medium">Quiz não disponível para esta aula.</p>
                  <button onClick={handleNextQuestion} className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-bold">Concluir direto</button>
               </div>
            )}
          </div>
        )}

        {/* Fixed Action Button at Bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-card via-card to-transparent pt-12 shrink-0 z-20 pointer-events-none">
          <div className="pointer-events-auto">
            {mode === 'teoria' && (
              <button 
                onClick={() => isAlreadyCompleted ? navigate('/knowledge') : setMode('quiz')}
                disabled={isAlreadyCompleted}
                className={`w-full py-4 rounded-2xl font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  isAlreadyCompleted
                    ? 'bg-success text-white opacity-80 cursor-not-allowed' 
                    : 'bg-primary text-primary-foreground hover:bg-primary/90'
                }`}
              >
                {isAlreadyCompleted ? (
                  <>
                    <CheckCircle2 size={20} />
                    Aula já concluída
                  </>
                ) : (
                  `Responder Quiz (+${lesson.xp} XP)`
                )}
              </button>
            )}
            
            {mode === 'quiz' && showFeedback && currentQuestionIndex < (lesson.quiz?.length || 0) && (
               <button 
                  onClick={handleNextQuestion}
                  className="w-full py-4 rounded-2xl font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 animate-pop-in"
                >
                  Continuar
                </button>
            )}
          </div>
        </div>
        
        {/* Finn FAB (in teoria mode) */}
        {mode === 'teoria' && !showChat && (
          <button
            onClick={() => setShowChat(true)}
            className="absolute bottom-[90px] right-5 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform z-30 overflow-hidden border-2 border-card"
          >
            <div className="w-10 h-10 translate-y-1">
              <FinnMascot expression="happy" size={40} hideBubble={true} animate={false}/>
            </div>
            <div className="absolute top-0 right-0 w-3 h-3 bg-destructive rounded-full border-2 border-primary-foreground animate-pulse"></div>
          </button>
        )}

        {/* Finn Chat Overlay */}
        {showChat && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-40 flex flex-col animate-in slide-in-from-bottom-full duration-300">
            <div className="flex-1" onClick={() => setShowChat(false)}></div>
            <div className="h-[75%] bg-card rounded-t-3xl border-t border-border shadow-[0_-10px_40px_rgba(0,0,0,0.1)] flex flex-col">
              <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center overflow-hidden">
                    <FinnMascot expression="happy" size={32} hideBubble={true} animate={false}/>
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-secondary">Tire dúvidas com Finn</h3>
                    <p className="text-[10px] text-muted-foreground line-clamp-1">Sobre: {lesson.titulo}</p>
                  </div>
                </div>
                <button onClick={() => setShowChat(false)} className="p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm font-medium">
                {chatMessages.length === 0 && (
                  <div className="bg-primary/5 border border-primary/20 rounded-2xl rounded-tl-sm p-4 w-[85%] text-secondary animate-in slide-in-from-left-2">
                    Ficou com alguma dúvida sobre <b>{lesson.titulo}</b>? Manda aqui que eu te explico de um jeito fácil!
                  </div>
                )}
                
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-4 rounded-2xl max-w-[85%] ${
                      msg.role === 'user' 
                        ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                        : 'bg-muted rounded-tl-sm text-secondary'
                    }`}>
                      <div className="markdown-body leading-relaxed space-y-2">
                        <Markdown components={{ 
                          p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-bold" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2" {...props} />,
                          ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2" {...props} />,
                          li: ({node, ...props}) => <li className="mb-1 last:mb-0" {...props} />
                        }}>{msg.text}</Markdown>
                      </div>
                    </div>
                  </div>
                ))}
                
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="p-4 rounded-2xl bg-muted rounded-tl-sm">
                      <div className="flex gap-1 items-center h-5">
                        <div className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 bg-card border-t border-border">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendChatMessage(); }} 
                  className="flex items-center gap-2 bg-muted rounded-full p-1 pl-4 border border-border/50 focus-within:border-primary/50 focus-within:ring-2 ring-primary/20 transition-all"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Faça uma pergunta sobre a aula..."
                    className="flex-1 bg-transparent border-none text-sm focus:outline-none placeholder:text-muted-foreground"
                    disabled={isChatLoading}
                  />
                  <button 
                    type="submit"
                    disabled={!chatInput.trim() || isChatLoading}
                    className="p-2.5 rounded-full bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
