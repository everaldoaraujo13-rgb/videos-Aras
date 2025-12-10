import React, { useState, useEffect, useCallback } from 'react';
import { AspectRatio, VideoGenerationState } from './types';
import { checkApiKey, promptForApiKey, generateVideo } from './services/geminiService';
import { Button } from './components/Button';
import { VideoPlayer } from './components/VideoPlayer';

// The default institutional prompt provided by the user
const DEFAULT_PROMPT = `Produza um vídeo institucional em português, formato horizontal 16:9, duração ~45-60 segundos. 

Imagens: escritório moderno de TI, técnicos instalando cabos de rede, conectando computadores, configurando roteadores/switches; transição para ambientes de escritório com computadores funcionando em rede; close-up em tela com pasta compartilhada sincronizando instantaneamente entre máquinas; cena de coworkers trocando arquivos e colaborando; em seguida, cena de impressora corporativa imprimindo documentos, pessoa pega e sorri.

Narração (voz masculina ou feminina, tom firme e confiável): 'Sua empresa precisa de uma infraestrutura confiável. Nós configuramos redes seguras, garantimos compartilhamento de arquivos e impressão eficiente — tudo pronto para sua equipe trabalhar com foco e produtividade'. 

Final: logo da empresa + dados de contato + chamada para ação: 'Entre em contato e leve sua TI ao próximo nível'. Música de fundo suave, profissional, transições limpas.`;

const App: React.FC = () => {
  const [hasKey, setHasKey] = useState(false);
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  
  const [genState, setGenState] = useState<VideoGenerationState>({
    status: 'idle',
    videoUrl: null,
    error: null,
    progressMessage: ''
  });

  // Check for API key on mount and when window gains focus (in case user selected it in a popup)
  const verifyKey = useCallback(async () => {
    const valid = await checkApiKey();
    setHasKey(valid);
  }, []);

  useEffect(() => {
    verifyKey();
    window.addEventListener('focus', verifyKey);
    return () => window.removeEventListener('focus', verifyKey);
  }, [verifyKey]);

  const handleSelectKey = async () => {
    await promptForApiKey();
    // Immediate check, though focus listener acts as backup
    await verifyKey();
  };

  const handleGenerate = async () => {
    if (!hasKey) {
      await handleSelectKey();
      return;
    }

    setGenState({
      status: 'generating',
      videoUrl: null,
      error: null,
      progressMessage: 'Initializing request...'
    });

    try {
      const url = await generateVideo(prompt, aspectRatio, (msg) => {
        setGenState(prev => ({ ...prev, progressMessage: msg }));
      });
      
      setGenState({
        status: 'completed',
        videoUrl: url,
        error: null,
        progressMessage: 'Done!'
      });

    } catch (err: any) {
      setGenState({
        status: 'error',
        videoUrl: null,
        error: err.message || 'An unexpected error occurred.',
        progressMessage: ''
      });
      
      // If error suggests auth issues, reset key state
      if (err.message && err.message.includes("Select your key")) {
        setHasKey(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-4 md:p-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Controls */}
        <div className="flex flex-col gap-6">
          
          {/* Header */}
          <header className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
                Veo Studio
              </h1>
            </div>
            <p className="text-slate-400 text-sm">
              Generate institutional and professional videos powered by Google's Veo 3 model.
            </p>
          </header>

          {/* API Key Status */}
          {!hasKey && (
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-sm text-yellow-200/80">
                <p className="font-semibold text-yellow-200">API Key Required</p>
                <p>You must select a paid project API key to use Veo.</p>
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-white mt-1 inline-block">View billing docs</a>
              </div>
              <Button onClick={handleSelectKey} variant="secondary" className="whitespace-nowrap">
                Select API Key
              </Button>
            </div>
          )}

          {/* Prompt Input */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-300">
              Video Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full h-64 bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-sm leading-relaxed text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none transition-all placeholder-slate-500"
              placeholder="Describe your video in detail..."
            />
          </div>

          {/* Aspect Ratio Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-300">
              Aspect Ratio
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setAspectRatio('16:9')}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                  aspectRatio === '16:9'
                    ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                    : 'border-slate-700 bg-slate-800/30 text-slate-400 hover:border-slate-600'
                }`}
              >
                <div className="w-12 h-7 border-2 border-current rounded-sm"></div>
                <span className="text-xs font-semibold">Landscape (16:9)</span>
              </button>

              <button
                onClick={() => setAspectRatio('9:16')}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                  aspectRatio === '9:16'
                    ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                    : 'border-slate-700 bg-slate-800/30 text-slate-400 hover:border-slate-600'
                }`}
              >
                <div className="w-7 h-12 border-2 border-current rounded-sm"></div>
                <span className="text-xs font-semibold">Portrait (9:16)</span>
              </button>
            </div>
          </div>

          {/* Generate Action */}
          <div className="pt-2">
            <Button 
              onClick={handleGenerate} 
              disabled={!hasKey || !prompt.trim() || genState.status === 'generating'}
              className="w-full py-4 text-lg"
            >
              Generate Video
            </Button>
            {genState.status === 'generating' && (
              <p className="text-center text-xs text-slate-500 mt-2 animate-pulse">
                {genState.progressMessage}
              </p>
            )}
            {genState.status === 'error' && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-sm">
                <strong>Error:</strong> {genState.error}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Preview / Result */}
        <div className="lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)] flex flex-col">
          <div className="flex-1 bg-slate-800/30 border border-slate-800 rounded-2xl p-6 flex items-center justify-center relative overflow-hidden backdrop-blur-sm">
            
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>

            {genState.status === 'idle' && (
              <div className="text-center text-slate-500 max-w-xs">
                <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p>Your generated video will appear here.</p>
              </div>
            )}

            {genState.status === 'generating' && (
              <div className="text-center space-y-6 max-w-xs w-full">
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                    </svg>
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-medium text-white">Creating Video</h3>
                  <p className="text-sm text-slate-400">
                    Veo is dreaming up your scene. <br/>
                    <span className="text-xs opacity-75">This usually takes 1-2 minutes.</span>
                  </p>
                </div>
              </div>
            )}

            {(genState.status === 'completed' || genState.videoUrl) && (
              <VideoPlayer videoUrl={genState.videoUrl} aspectRatio={aspectRatio} />
            )}
            
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;