
import React, { useState, useRef, useEffect } from 'react';
import { UserState } from '../types';

interface AuthProps {
  onLogin: (user: UserState) => void;
  existingUsers: UserState[];
}

const AuthScreen: React.FC<AuthProps> = ({ onLogin, existingUsers }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isBiometricScanning, setIsBiometricScanning] = useState(false);
  const [isQRScanning, setIsQRScanning] = useState(false);
  const [isTouchIDActive, setIsTouchIDActive] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    if (isQRScanning) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isQRScanning]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 640, height: 640 },
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Camera hardware required for QR Sync.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSignUp) {
      if (!email || !password || !name) return setError("Missing Credentials");
      const newUser: UserState = {
        id: `u-${Date.now()}`,
        email, password, name,
        balance: 15,
        transactions: [{ id: 't0', type: 'deposit', amount: 15, currency: 'coins', description: 'Genesis Bonus', timestamp: Date.now() }],
        vouchers: [], totalWeight: 0, impact: { co2Saved: 0, waterSaved: 0 }
      };
      triggerBiometric(() => onLogin(newUser));
    } else {
      const user = existingUsers.find(u => u.email === email && u.password === password);
      if (user) triggerBiometric(() => onLogin(user));
      else setError("Auth Error: Invalid Node ID");
    }
  };

  const triggerBiometric = (callback: () => void) => {
    setIsBiometricScanning(true);
    setTimeout(() => {
        setIsBiometricScanning(false);
        setIsTouchIDActive(false);
        callback();
    }, 2500);
  };

  const handleQRVerify = () => {
    setIsBiometricScanning(true);
    setIsQRScanning(false);
    setTimeout(() => {
      const guestUser = existingUsers[0] || {
        id: 'u-guest',
        email: 'hero@ecovend.ai',
        name: 'Eco Hero',
        balance: 50,
        transactions: [],
        vouchers: [],
        totalWeight: 2.5,
        impact: { co2Saved: 4, waterSaved: 62 }
      };
      onLogin(guestUser);
    }, 1500);
  };

  const handleTouchIDClick = () => {
    const guestUser = existingUsers[0] || {
        id: 'u-guest',
        email: 'hero@ecovend.ai',
        name: 'Eco Hero',
        balance: 50,
        transactions: [],
        vouchers: [],
        totalWeight: 2.5,
        impact: { co2Saved: 4, waterSaved: 62 }
    };
    triggerBiometric(() => onLogin(guestUser));
  };

  // TOUCH ID TERMINAL VIEW
  if (isTouchIDActive) {
    return (
      <div className="fixed inset-0 bg-[#F8F9FB] z-[150] flex flex-col animate-in fade-in duration-300">
        {/* Cinematic Scanning Overlay during active scan */}
        {isBiometricScanning && (
          <div className="absolute inset-0 bg-[#020202]/95 backdrop-blur-md flex flex-col items-center justify-center z-[160] animate-in fade-in duration-500">
            <div className="relative">
              <i className="fas fa-fingerprint text-8xl text-emerald-500 animate-pulse"></i>
              <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full scale-150 animate-ping"></div>
            </div>
            <p className="heading-italic text-emerald-400 text-xl tracking-[0.3em] mt-12 animate-pulse italic">Authenticating...</p>
            <p className="text-[10px] text-white/30 uppercase font-black tracking-[0.5em] mt-4">Syncing Biometric Signature</p>
          </div>
        )}

        {/* Header (Top Panel) */}
        <div className="bg-[#090B10] pt-16 pb-12 flex flex-col items-center justify-center border-b border-white/5">
          <div className="w-16 h-16 bg-[#22C55E] rounded-[1.25rem] flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
            <i className="fas fa-leaf text-3xl text-white"></i>
          </div>
          <h1 className="text-3xl font-black italic text-white tracking-tighter uppercase mb-1">
            ECOVEND <span className="text-[#22C55E]">AI</span>
          </h1>
          <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.5em]">Auth Terminal v2.4</p>
        </div>

        {/* Body Container */}
        <div className="flex-1 bg-white rounded-t-[3.5rem] -mt-8 relative z-10 flex flex-col items-center justify-between p-12 shadow-[0_-20px_50px_rgba(0,0,0,0.05)]">
          <div className="text-center mt-8">
            <h2 className="text-4xl font-black text-[#1F2937] italic uppercase tracking-tight mb-2">Touch ID</h2>
            <p className="text-[10px] text-[#94A3B8] font-black uppercase tracking-[0.2em]">Place thumb on the scanner</p>
          </div>

          {/* Sensor Area */}
          <div className="relative flex items-center justify-center">
             <div className="w-56 h-56 rounded-full bg-[#F8FAFC] flex items-center justify-center shadow-inner border border-[#F1F5F9] group haptic-active">
                <div className="w-48 h-48 rounded-full bg-white shadow-xl flex items-center justify-center relative overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                   <i className="fas fa-fingerprint text-7xl text-[#CBD5E1] group-hover:text-[#22C55E] group-hover:scale-110 transition-all duration-500"></i>
                </div>
                {/* Visual Glow */}
                <div className="absolute inset-0 bg-[#22C55E]/5 blur-3xl rounded-full scale-75 animate-pulse pointer-events-none"></div>
             </div>
          </div>

          {/* Footer Actions */}
          <div className="w-full flex flex-col items-center gap-8 mb-4">
            <button 
              onClick={handleTouchIDClick}
              className="w-full max-w-xs py-7 bg-[#0F172A] text-white text-xl font-black italic uppercase rounded-[2rem] shadow-2xl hover:bg-[#1E293B] hover:scale-[1.02] active:scale-[0.98] transition-all haptic-active tracking-tighter"
            >
              Contact Sensor
            </button>

            <button 
              onClick={() => setIsTouchIDActive(false)}
              className="text-[10px] text-[#94A3B8] font-black uppercase tracking-[0.3em] hover:text-[#0F172A] transition-colors"
            >
              Return to Passkey
            </button>
          </div>
        </div>
      </div>
    );
  }

  // QR SCANNER VIEW
  if (isQRScanning) {
    return (
      <div className="fixed inset-0 bg-[#F8F9FB] z-[150] flex flex-col animate-in fade-in duration-300">
        <div className="bg-[#0F172A] py-8 flex flex-col items-center justify-center">
          <div className="flex items-center gap-2 mb-1">
             <div className="w-5 h-5 bg-[#22C55E] rounded-md flex items-center justify-center">
                <i className="fas fa-leaf text-[10px] text-white"></i>
             </div>
             <h1 className="heading-italic text-white text-xl tracking-tighter italic">EcoVend <span className="text-[#22C55E]">AI</span></h1>
          </div>
          <p className="text-[8px] text-gray-500 font-black uppercase tracking-[0.4em]">Auth Terminal v2.4</p>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-8">
          <h2 className="heading-italic text-3xl italic text-[#0F172A] mb-2">Scan Profile</h2>
          <p className="text-[10px] text-[#94A3B8] font-black uppercase tracking-widest mb-12">Align QR Code in the frame</p>

          <div className="relative w-full max-w-xs aspect-square bg-[#020202] rounded-[3rem] p-2 shadow-2xl border-white border-8">
            <div className="w-full h-full rounded-[2.5rem] overflow-hidden relative">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover grayscale opacity-40" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-12">
                 <div className="w-full h-full border-2 border-[#22C55E]/20 relative">
                    <div className="absolute -top-1 -left-1 w-12 h-12 border-t-4 border-l-4 border-[#22C55E] rounded-tl-xl"></div>
                    <div className="absolute -top-1 -right-1 w-12 h-12 border-t-4 border-r-4 border-[#22C55E] rounded-tr-xl"></div>
                    <div className="absolute -bottom-1 -left-1 w-12 h-12 border-b-4 border-l-4 border-[#22C55E] rounded-bl-xl"></div>
                    <div className="absolute -bottom-1 -right-1 w-12 h-12 border-b-4 border-r-4 border-[#22C55E] rounded-br-xl"></div>
                    <div className="absolute left-0 w-full h-1 bg-[#22C55E] shadow-[0_0_15px_#22C55E] opacity-50 animate-[progress_3s_infinite] top-0"></div>
                 </div>
              </div>
            </div>
          </div>

          <button 
            onClick={handleQRVerify}
            className="w-full max-w-xs mt-16 py-6 bg-[#0F172A] text-white heading-italic italic text-xl rounded-[1.8rem] shadow-xl hover:bg-[#1E293B] transition-all haptic-active"
          >
            Verify Now
          </button>

          <button 
            onClick={() => setIsQRScanning(false)}
            className="mt-12 text-[10px] text-[#94A3B8] font-black uppercase tracking-[0.2em] hover:text-[#0F172A] transition-colors"
          >
            Return to Passkey
          </button>
        </div>
      </div>
    );
  }

  // MAIN LOGIN VIEW
  return (
    <div className="fixed inset-0 bg-[#F8F9FB] z-[100] flex flex-col items-center justify-center p-6 overflow-y-auto">
      {/* Fallback overlay for form-based biometric trigger */}
      {isBiometricScanning && (
        <div className="absolute inset-0 bg-[#020202] flex flex-col items-center justify-center z-[110] animate-in fade-in duration-500">
          <div className="w-full h-1 bg-emerald-400 absolute top-0 animate-[bounce_2s_infinite] shadow-emerald-500 shadow-xl"></div>
          <div className="relative">
             <i className="fas fa-fingerprint text-8xl text-emerald-500 animate-pulse"></i>
             <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full scale-150 animate-ping"></div>
          </div>
          <p className="heading-italic text-emerald-400 text-xl tracking-[0.3em] mt-12 animate-pulse italic">Authenticating...</p>
          <p className="text-[10px] text-white/30 uppercase font-black tracking-[0.5em] mt-4">Syncing Biometric Signature</p>
        </div>
      )}

      <div className="w-full max-w-sm flex flex-col">
        <div className="mb-10 pl-2">
          <h2 className="heading-italic text-4xl italic text-[#0F172A] tracking-tighter">
            Secure Login
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <label className="text-[10px] text-[#94A3B8] font-black uppercase tracking-widest pl-1">
              Eco Identity (Email)
            </label>
            <div className="relative group">
              <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#22C55E] transition-colors">
                <i className="fas fa-at"></i>
              </div>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-[#E2E8F0] rounded-[1.5rem] py-5 pl-14 pr-6 text-[#0F172A] font-semibold outline-none focus:border-[#22C55E] focus:ring-4 focus:ring-[#22C55E]/5 transition-all shadow-sm"
                placeholder="hero@ecovend.ai"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-[10px] text-[#94A3B8] font-black uppercase tracking-widest pl-1">
              Secure Key (Password)
            </label>
            <div className="relative group">
              <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#22C55E] transition-colors">
                <i className="fas fa-shield-halved"></i>
              </div>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-[#E2E8F0] rounded-[1.5rem] py-5 pl-14 pr-6 text-[#0F172A] font-semibold outline-none focus:border-[#22C55E] focus:ring-4 focus:ring-[#22C55E]/5 transition-all shadow-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl animate-in shake duration-500">
               <p className="text-[10px] text-red-500 font-bold uppercase text-center tracking-widest">{error}</p>
            </div>
          )}

          <button 
            type="submit" 
            className="w-full py-6 bg-[#22C55E] text-white heading-italic italic text-xl rounded-[1.8rem] shadow-[0_15px_30px_rgba(34,197,94,0.3)] hover:bg-[#16A34A] hover:scale-[1.02] active:scale-[0.98] transition-all haptic-active flex items-center justify-center gap-2"
          >
            Authenticate
          </button>
        </form>

        <div className="relative my-14 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E2E8F0]"></div>
          </div>
          <span className="relative bg-[#F8F9FB] px-6 text-[9px] text-[#94A3B8] font-black uppercase tracking-[0.3em]">
            Biometric Access
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setIsQRScanning(true)}
            className="bg-white/50 border border-[#E2E8F0] rounded-[2.5rem] p-8 flex flex-col items-center gap-4 hover:bg-white hover:shadow-xl transition-all group haptic-active"
          >
            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-[#F1F5F9] flex items-center justify-center">
              <i className="fas fa-qrcode text-[#0F172A] text-2xl group-hover:scale-110 transition-transform"></i>
            </div>
            <span className="text-[10px] text-[#94A3B8] font-black uppercase tracking-widest">QR Sync</span>
          </button>

          <button 
            onClick={() => setIsTouchIDActive(true)}
            className="bg-white/50 border border-[#E2E8F0] rounded-[2.5rem] p-8 flex flex-col items-center gap-4 hover:bg-white hover:shadow-xl transition-all group haptic-active"
          >
            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-[#F1F5F9] flex items-center justify-center">
              <i className="fas fa-fingerprint text-[#0F172A] text-2xl group-hover:scale-110 transition-transform"></i>
            </div>
            <span className="text-[10px] text-[#94A3B8] font-black uppercase tracking-widest">Touch ID</span>
          </button>
        </div>

        <button 
          onClick={() => setIsSignUp(!isSignUp)} 
          className="mt-16 text-[10px] text-[#94A3B8] hover:text-[#22C55E] uppercase font-black tracking-[0.2em] text-center transition-colors"
        >
          {isSignUp ? 'Already a Protector? Return' : 'New Protector? Join Now'}
        </button>
      </div>
    </div>
  );
};

export default AuthScreen;
