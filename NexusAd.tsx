import React from 'react';
import { ExternalLink, Info } from 'lucide-react';

interface NexusAdProps {
  type: 'banner' | 'sidebar' | 'inline';
}

const NexusAd: React.FC<NexusAdProps> = ({ type }) => {
  return (
    <div className="w-full p-4 glass rounded-2xl border border-zinc-800 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center font-bold text-zinc-600">AD</div>
        <div>
          <span className="text-[10px] font-bold text-zinc-500 uppercase">Sponsorisé</span>
          <h4 className="text-sm font-bold text-zinc-200">CyberCompute Cloud — Puissance IA brute</h4>
        </div>
      </div>
      <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all">
        Essayer
      </button>
    </div>
  );
};

export default NexusAd;