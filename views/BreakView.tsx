import React, { useEffect, useMemo } from 'react';
import type { FocusSession } from '../types';
import { useTimer } from '../hooks/useTimer';
import { MICRO_BREAK_SUGGESTIONS } from '../constants';
import { Button } from '../components/common/Button';

interface BreakViewProps {
  session: FocusSession;
  onComplete: () => void;
}

const safelySendMessage = (message: any) => {
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
    try {
      chrome.runtime.sendMessage(message);
    } catch (e) {
      console.warn("Failed to send message:", e);
    }
  }
};

export const BreakView = ({ session, onComplete }: BreakViewProps) => {
  const { timeLeftFormatted, secondsLeft } = useTimer(session.endTime);
  const suggestion = useMemo(() => MICRO_BREAK_SUGGESTIONS[Math.floor(Math.random() * MICRO_BREAK_SUGGESTIONS.length)], []);

  useEffect(() => {
    safelySendMessage({ action: 'PLAY_BREAK_SOUND' });
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onComplete();
    }
  }, [secondsLeft, onComplete]);

  return (
    <div className="page-container justify-center items-center text-center animate-in"
         style={{ background: 'linear-gradient(to bottom, #1a1c1a, #0c2e23)' }}>

      <div className="mb-8">
        <span className="text-label text-emerald-300">PAUSA REGENERATIVA</span>
        <h1 className="timer-huge">{timeLeftFormatted}</h1>
      </div>

      <div className="card-glass w-full mb-8 border-l-4 border-l-emerald-500">
        <p className="text-xs text-emerald-400 font-bold mb-2 uppercase">Sugestão</p>
        <p className="text-lg italic text-white opacity-90">"{suggestion}"</p>
      </div>

      <Button variant="ghost" onClick={onComplete} className="border-primary text-emerald-300 hover:bg-dim">
        Encerrar Pausa
      </Button>
    </div>
  );
};