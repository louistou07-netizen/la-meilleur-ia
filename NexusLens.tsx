import React, { useState, useRef } from 'react';
import { ScanSearch, Upload, Loader2, Maximize2 } from 'lucide-react';
import { analyzeImage } from './geminiService';
import { User as UserType } from './types';

interface NexusLensProps {
  language: string;
  user: UserType;
  deductCredits: (amount: number) => boolean;
}

const NexusLens: React.FC<NexusLensProps> = ({ language, user, deductCredits }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('Décrivez cette image en détail.');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setAnalysis(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage || isLoading) return;
    if (!deductCredits(3)) return;

    setIsLoading(true);
    try {
      const result = await analyzeImage(selectedImage, prompt);
      setAnalysis(result || "Pas d'analyse générée.");
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-zinc-900 bg-zinc-950/50 flex items-center gap-3">
        <ScanSearch className="text-amber-500 w-6 h-6" />
        <h2 className="font-heading font-bold text-xl">Nexus Lens</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div onClick={() => fileInputRef.current?.click()} className="aspect-video w-full rounded-2xl border-2 border-dashed border-zinc-800 bg-zinc-900 flex flex-col items-center justify-center cursor-pointer overflow-hidden">
            {selectedImage ? <img src={selectedImage} className="w-full h-full object-cover" /> : <><Upload className="w-8 h-8 text-zinc-700 mb-2"/><p className="text-zinc-500 text-sm">Uploader une image</p></>}
          </div>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
          <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm" />
          <button onClick={handleAnalyze} disabled={!selectedImage || isLoading} className="w-full py-4 bg-amber-600 text-white font-bold rounded-xl flex items-center justify-center gap-2">
            {isLoading ? <Loader2 className="animate-spin" /> : <Maximize2 className="w-4 h-4"/>} Analyser
          </button>
        </div>
        <div className="glass p-6 rounded-2xl border border-zinc-800 h-fit min-h-[300px]">
          <h3 className="text-xs font-bold text-zinc-500 uppercase mb-4 tracking-widest">Résultat du Scan</h3>
          <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">{analysis || "En attente de scan..."}</p>
        </div>
      </div>
    </div>
  );
};

export default NexusLens;