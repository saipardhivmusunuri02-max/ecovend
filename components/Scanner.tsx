
import React, { useRef, useState, useEffect } from 'react';
import { analyzeRecyclable } from '../geminiService';
import { ScanResult, MaterialType } from '../types';

interface ScannerProps {
  onScanSuccess: (result: ScanResult) => void;
}

const Scanner: React.FC<ScannerProps> = ({ onScanSuccess }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPendingConfirmation, setIsPendingConfirmation] = useState(false);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [capturedImg, setCapturedImg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hudData, setHudData] = useState({ temp: '24.5°C', noise: '12dB', focus: '1.0' });

  useEffect(() => {
    startCamera();
    const interval = setInterval(() => {
      setHudData({
        temp: (22 + Math.random() * 5).toFixed(1) + '°C',
        noise: (10 + Math.random() * 15).toFixed(0) + 'dB',
        focus: (0.9 + Math.random() * 0.1).toFixed(2)
      });
    }, 2000);
    return () => {
      stopCamera();
      clearInterval(interval);
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: 1280, height: 720 },
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Lens initialization failure. Sensor check required.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || isAnalyzing || isPendingConfirmation) return;
    setIsAnalyzing(true);
    setError(null);
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Data = canvas.toDataURL('image/jpeg', 0.8);
      const base64Image = base64Data.split(',')[1];
      setCapturedImg(base64Data);
      
      try {
        const result = await analyzeRecyclable(base64Image);
        if (result.material !== MaterialType.UNKNOWN) {
          setLastResult(result);
          setIsPendingConfirmation(true); 
        } else {
          setError("Material non-compliant. Align profile with HUD markers.");
          setCapturedImg(null);
        }
      } catch (err) {
        setError("Neural link timeout. Resyncing system core...");
        setCapturedImg(null);
      }
    }
    setIsAnalyzing(false);
  };

  const handleDeposit = () => {
    if (lastResult) {
      onScanSuccess(lastResult);
      setIsPendingConfirmation(false);
      setLastResult(null);
      setCapturedImg(null);
    }
  };

  const handleDiscard = () => {
    setIsPendingConfirmation(false);
    setLastResult(null);
    setCapturedImg(null);
  };

  return (
    <div className="flex flex-col items-center gap-12 max-w-4xl mx-auto py-4">
      <div className="text-center space-y-3">
        <h2 className="heading-italic text-6xl italic tracking-tighter uppercase leading-none">
          Visual <span className="text-[#22C55E]">Analysis</span>
        </h2>
        <p className="text-[#94A3B8] text-[10px] font-black uppercase tracking-[0.4em]">
          Biometric Material Verification • Node V3.0
        </p>
      </div>

      <div className="w-full flex flex-col lg:flex-row gap-10 items-start">
        <div className="flex-1 relative w-full">
          <div className="relative aspect-[4/3] bg-[#020202] rounded-[3rem] border-[12px] border-white shadow-2xl overflow-hidden group">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className={`w-full h-full object-cover transition-opacity duration-1000 ${isAnalyzing || isPendingConfirmation ? 'opacity-30 blur-sm' : 'opacity-100'}`} 
            />
            <canvas ref={canvasRef} className="hidden" />

            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 font-mono">
              <div className="flex justify-between items-start opacity-40">
                <div className="flex flex-col gap-1">
                   <div className="flex items-center gap-2 text-[8px] text-[#22C55E] font-black uppercase tracking-widest">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse"></div>
                      REC: LIVE_STREAM_X82
                   </div>
                   <div className="text-[10px] text-white">40.7128° N, 74.0060° W</div>
                </div>
                <div className="text-right text-[10px] text-white space-y-0.5">
                   <div>TEMP: {hudData.temp}</div>
                   <div>NOISE: {hudData.noise}</div>
                   <div>FOCUS: {hudData.focus}</div>
                </div>
              </div>

              {!isPendingConfirmation && (
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-64 h-64 relative">
                      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#22C55E] rounded-tl-lg"></div>
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#22C55E] rounded-tr-lg"></div>
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#22C55E] rounded-bl-lg"></div>
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#22C55E] rounded-br-lg"></div>
                      <div className={`absolute inset-x-4 top-1/2 h-0.5 bg-[#22C55E] shadow-[0_0_20px_#22C55E] transition-all duration-500 ${isAnalyzing ? 'animate-[progress_2s_infinite] opacity-100' : 'opacity-0'}`}></div>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-0.5 border-t border-dashed border-white/20"></div>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0.5 h-48 border-l border-dashed border-white/20"></div>
                   </div>
                </div>
              )}

              <div className="flex justify-between items-end opacity-40 text-[8px] text-white font-black tracking-widest uppercase">
                 <div>{isPendingConfirmation ? "Session Locked" : "Awaiting Profile Match..."}</div>
                 <div>EcoVend Secure Protocol Active</div>
              </div>
            </div>

            {isAnalyzing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10 animate-in fade-in">
                <div className="w-20 h-20 border-2 border-t-[#22C55E] border-white/10 rounded-full animate-spin"></div>
                <p className="mt-6 text-[10px] font-black text-white uppercase tracking-[0.5em] animate-pulse">Extracting Identity Metadata</p>
              </div>
            )}
            
            {isPendingConfirmation && capturedImg && (
               <div className="absolute inset-0 z-[5] animate-in fade-in duration-500">
                  <img src={capturedImg} className="w-full h-full object-cover grayscale opacity-40" />
                  <div className="absolute inset-0 bg-[#0F172A]/20 backdrop-blur-[2px]"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                     <div className="bg-white/10 border border-white/20 px-8 py-4 rounded-2xl backdrop-blur-md">
                        <p className="text-white text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">Waiting for User Authorization</p>
                     </div>
                  </div>
               </div>
            )}
          </div>

          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4">
            {!isPendingConfirmation && (
              <button 
                onClick={captureAndAnalyze}
                disabled={isAnalyzing}
                className={`w-24 h-24 rounded-full border-[10px] border-[#F8F9FB] shadow-2xl transition-all haptic-active flex items-center justify-center group ${
                  isAnalyzing ? 'bg-gray-300' : 'bg-[#22C55E] hover:scale-110 active:scale-90 shadow-emerald-500/20'
                }`}
              >
                <i className={`fas fa-camera text-white text-3xl group-hover:rotate-12 transition-transform ${isAnalyzing ? 'animate-pulse' : ''}`}></i>
              </button>
            )}
          </div>
        </div>

        <div className="w-full lg:w-[320px] shrink-0">
          {lastResult && capturedImg ? (
            <div className="bg-white rounded-[3rem] p-6 border border-[#E2E8F0] shadow-xl animate-in slide-in-from-right-12 duration-700 relative flex flex-col h-full group">
               <div className="absolute top-10 left-10 z-10">
                  <span className={`bg-[#22C55E] text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg border border-white/20 ${isPendingConfirmation ? 'animate-pulse' : ''}`}>
                    {isPendingConfirmation ? 'AWAITING AUTH' : 'MATCH FOUND'}
                  </span>
               </div>

               <div className="aspect-[4/5] rounded-[2.5rem] overflow-hidden bg-[#F8FAFC] mb-8 border border-[#F1F5F9] isolation-auto">
                  <img src={capturedImg} alt="Scan Result" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
               </div>

               <div className="px-2 pb-2">
                 <div className="flex flex-col mb-4">
                    <span className="text-[10px] font-black text-[#22C55E] uppercase tracking-widest mb-1">Company Origin</span>
                    <h3 className="text-3xl font-black italic text-[#0F172A] tracking-tighter uppercase leading-tight line-clamp-1">{lastResult.brand}</h3>
                 </div>

                 <div className="flex items-center gap-2 mb-8">
                    <span className="bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1 rounded-lg text-[10px] font-bold text-[#0F172A]">{lastResult.material}</span>
                    <span className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest">Conf. {Math.round(lastResult.confidence * 100)}%</span>
                 </div>
                 
                 <div className="flex flex-col gap-4 pt-6 border-t border-[#F1F5F9]">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                         <span className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest">EST. REBATE</span>
                         <span className="text-4xl font-black italic text-[#22C55E]">+{lastResult.coins} <span className="text-[10px] uppercase not-italic ml-1 font-bold">COINS</span></span>
                      </div>
                      <div className="w-14 h-14 bg-[#F0FDF4] rounded-2xl flex items-center justify-center text-[#22C55E] shadow-sm">
                         <i className="fas fa-coins text-2xl"></i>
                      </div>
                    </div>

                    {isPendingConfirmation && (
                      <div className="flex flex-col gap-3 mt-4">
                        <button 
                          onClick={handleDeposit}
                          className="w-full py-6 bg-[#22C55E] text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:bg-[#16A34A] transition-all haptic-active flex items-center justify-center gap-3 group/btn"
                        >
                           <span>Confirm Deposit</span>
                           <i className="fas fa-arrow-right group-hover/btn:translate-x-1 transition-transform"></i>
                        </button>
                        <button 
                          onClick={handleDiscard}
                          className="w-full py-4 bg-[#F8FAFC] text-[#94A3B8] border border-[#E2E8F0] rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest hover:text-red-500 hover:border-red-100 transition-all haptic-active"
                        >
                          Discard & Cancel
                        </button>
                      </div>
                    )}
                 </div>
               </div>
            </div>
          ) : (
            <div className="h-full border-2 border-dashed border-[#E2E8F0] rounded-[3.5rem] p-12 flex flex-col items-center justify-center text-center opacity-40">
               <i className="fas fa-barcode text-5xl text-[#94A3B8] mb-6"></i>
               <p className="text-[10px] font-black uppercase tracking-[0.3em] leading-relaxed">
                  Await corporate node handshake<br/>to display brand metadata
               </p>
            </div>
          )}

          {error && (
            <div className="mt-8 bg-red-50 border border-red-100 p-6 rounded-[2rem] text-red-500 animate-in shake">
              <div className="flex items-center gap-3 mb-2">
                <i className="fas fa-triangle-exclamation"></i>
                <span className="text-[10px] font-black uppercase tracking-widest">Protocol Warning</span>
              </div>
              <p className="text-xs font-bold">{error}</p>
            </div>
          )}
        </div>
      </div>
      
      {!isPendingConfirmation && (
        <div className="mt-4 flex items-center gap-8 opacity-20">
           <div className="flex items-center gap-2">
              <i className="fas fa-crosshairs text-xs"></i>
              <span className="text-[9px] font-black uppercase tracking-widest">Center Logo</span>
           </div>
           <div className="flex items-center gap-2">
              <i className="fas fa-database text-xs"></i>
              <span className="text-[9px] font-black uppercase tracking-widest">Analyzing Stream...</span>
           </div>
        </div>
      )}
    </div>
  );
};

export default Scanner;
