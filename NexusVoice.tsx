import React, { useState, useRef } from 'react';
import { Mic2, Play, Volume2, Loader2, Music } from 'lucide-react';
import { generateNexusSpeech } from './geminiService';
import { User as UserType } from './types';

interface NexusVoiceProps {
  language: string;
  user: UserType;
  deductCredits: (amount: number) => boolean;
}

const NexusVoice: React.FC<NexusVoiceProps> = ({ language, user, deductCredits }) => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('Kore');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const canSynthesize = user.tier === 'elite' || user.credits >= 2;

  const voices = [
    { name: 'Kore', gender: 'Female' },
    { name: 'Puck', gender: 'Male' },
    { name: 'Zephyr', gender: 'Neutral' }
  ];

  const handleSynthesize = async () => {
    if (!text.trim() || isSynthesizing) return;
    if (!deductCredits(2)) return;

    setIsSynthesizing(true);
    try {
      const base64Audio = await generateNexusSpeech(text, selectedVoice);
      if (base64Audio) {
        if (!audioContextRef.current) audioContextRef.current = new AudioContext({ sampleRate: 24000 });
        const ctx = audioContextRef.current;
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        
        const dataInt16 = new Int16Array(bytes.buffer);
        const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSynthesizing(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-zinc-900 flex items-center gap-3 bg-zinc-950/50">
        <Mic2 className="text-cyan-500 w-6 h-6" />
        <h2 className="font-heading font-bold text-xl">Nexus Voice</h2>
      </div>
      <div className="p-8 max-w-2xl mx-auto w-full space-y-6">
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Nexus va prononcer ce texte..." className="w-full h-48 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-zinc-100 outline-none" />
        <div className="grid grid-cols-3 gap-3">
          {voices.map(v => (
            <button key={v.name} onClick={() => setSelectedVoice(v.name)} className={`p-4 rounded-xl border text-sm font-bold ${selectedVoice === v.name ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400' : 'border-zinc-800 text-zinc-500'}`}>{v.name}</button>
          ))}
        </div>
        <button onClick={handleSynthesize} disabled={!text.trim() || isSynthesizing || !canSynthesize} className="w-full py-4 bg-cyan-600 text-white font-bold rounded-xl flex items-center justify-center gap-2">
          {isSynthesizing ? <Loader2 className="animate-spin" /> : <Play className="fill-current w-4 h-4"/>} Synthétiser
        </button>
      </div>
    </div>
  );
};

export default NexusVoice;