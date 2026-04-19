import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Briefcase, Key } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center p-8 relative overflow-hidden font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.1)_0%,transparent_50%)]" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm relative z-10"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tighter text-brand-accent">CORE.OS</h1>
          <p className="text-brand-text-secondary font-mono text-[10px] uppercase tracking-[0.4em] mt-2">Authorization Required</p>
        </div>

        <div className="bg-brand-sidebar border border-brand-border p-8 rounded-lg shadow-2xl">
          <div className="mb-8 space-y-2">
            <p className="text-xs font-bold text-brand-text-primary uppercase tracking-tight">System Identity Handshake</p>
            <p className="text-[11px] text-brand-text-secondary leading-relaxed">
              Commercial-grade security active. Please authorize via Google Relay to access the internal deployment infrastructure.
            </p>
          </div>

          <button 
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-3 bg-brand-accent text-brand-bg font-bold py-3 rounded-md hover:opacity-90 transition-all transform active:scale-95 group"
          >
            <Key className="w-4 h-4" />
            <span className="uppercase text-sm tracking-tighter">Enter Command Center</span>
          </button>
        </div>

        <div className="mt-8 text-center text-[9px] font-mono text-brand-text-secondary opacity-40 uppercase tracking-[0.6em]">
          ELITE_SYSTEMS // SECURE_NODE_ALPHA
        </div>
      </motion.div>
    </div>
  );
}
