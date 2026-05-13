import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { FinnMascot } from '../components/FinnMascot';
import { useProfile } from '../context/ProfileContext';

export function Welcome() {
  const navigate = useNavigate();
  const { profile } = useProfile();

  useEffect(() => {
    if (profile.diagnosticoGerado) {
      navigate('/dashboard');
    }
  }, [profile.diagnosticoGerado, navigate]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
        <div className="absolute top-[-50px] right-[-50px] w-40 h-40 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[20%] left-[-30px] w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
          
          {/* Logo / Title */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center mb-8"
          >
            <h1 className="text-8xl font-black tracking-tighter mb-2 bg-gradient-to-br from-primary via-teal-500 to-amber-500 bg-clip-text text-transparent pb-2 drop-shadow-md">Aman</h1>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-[0.25em] flex items-center justify-center gap-2">
              <Sparkles size={12} className="text-amber-500" />
              Prosperidade Financeira
              <Sparkles size={12} className="text-amber-500" />
            </p>
          </motion.div>

          {/* Mascot */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="mb-8 relative"
          >
            <div className="absolute inset-0 bg-amber-500/20 blur-2xl rounded-full transform scale-150" />
            <FinnMascot size={80} expression="excited" animate={true} hideBubble={true} />
          </motion.div>

          {/* Welcome Text */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
            className="text-center mb-4"
          >
            <h2 className="text-xl font-bold text-secondary mb-3">
              Transforme sua relação com o dinheiro
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed px-4">
              Com a ajuda do Finn, seu mentor financeiro, você vai aprender a poupar, investir e alcançar seus objetivos de forma leve e gamificada.
            </p>
          </motion.div>

        </div>

        {/* Action Button */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
          className="p-6 pb-8 relative z-10 w-full"
        >
          <button
            onClick={() => navigate('/onboarding')}
            className="w-full h-14 bg-primary text-primary-foreground rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-[0.98] shadow-lg shadow-primary/25"
          >
            Vamos começar
            <ArrowRight size={20} />
          </button>
        </motion.div>

      </div>
    </div>
  );
}
