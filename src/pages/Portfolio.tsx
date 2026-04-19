import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Briefcase, ChevronRight, Activity, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function Portfolio() {
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    const fetchPublicProjects = async () => {
      const q = query(collection(db, 'projects'), where('isPublic', '==', true), limit(3));
      const snapshot = await getDocs(q);
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchPublicProjects();
  }, []);

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text-primary font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 bg-brand-bg/80 backdrop-blur-md border-b border-brand-border">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-xl tracking-tighter text-brand-accent">CORE.PORTFOLIO</span>
        </div>
        <Link to="/login" className="bg-brand-accent text-brand-bg px-6 py-2 rounded-md text-sm font-bold hover:opacity-90 transition-opacity">
          Command Access
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="relative h-[80vh] flex flex-col justify-center px-8 sm:px-16 overflow-hidden">
        <div className="relative z-10 max-w-4xl">
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.6, y: 0 }}
            className="text-[10px] font-mono uppercase tracking-[0.4em] mb-4 text-brand-accent"
          >
            Commercial Operations . Systems Architecture
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-[10vw] sm:text-[8vw] font-extrabold leading-[0.9] tracking-tighter uppercase"
          >
            Engineering <br />
            Efficiency
          </motion.h1>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 flex flex-col sm:flex-row gap-8 items-start sm:items-center"
          >
            <p className="max-w-md text-brand-text-secondary text-lg font-medium leading-relaxed">
              Architecting high-density project management environments for elite digital operations and real-time telemetry.
            </p>
            <div className="flex items-center gap-2 text-[10px] font-mono text-brand-success">
              <div className="w-2 h-2 bg-brand-success rounded-full animate-pulse shadow-[0_0_8px_var(--color-brand-success)]" />
              SYSTEMS_ACTIVE
            </div>
          </motion.div>
        </div>
      </section>

      {/* Project Grid */}
      <section className="px-8 sm:px-16 py-24 bg-brand-sidebar border-t border-brand-border">
        <div className="mb-16">
          <h2 className="text-3xl font-bold uppercase tracking-tight">Deployment Registry</h2>
          <p className="text-brand-text-secondary mt-1 font-mono text-[10px] uppercase tracking-widest">Selected Public Assets</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.length > 0 ? projects.map((project, idx) => (
            <motion.div
              key={project.id}
              whileHover={{ borderColor: 'var(--color-brand-accent)' }}
              className="bg-brand-bg border border-brand-border p-6 rounded-lg transition-colors group cursor-pointer"
            >
              <div className="flex justify-between items-start mb-6">
                <span className="text-[10px] font-mono text-brand-text-secondary">0{idx + 1}</span>
                <span className="text-[10px] font-mono text-brand-accent uppercase">Node_{project.id.substring(0, 4)}</span>
              </div>
              <h3 className="text-xl font-bold mb-3 uppercase text-brand-text-primary">{project.name}</h3>
              <p className="text-brand-text-secondary text-sm font-medium mb-8 line-clamp-2">
                {project.description}
              </p>
              <div className="w-full bg-brand-sidebar h-1.5 rounded-full mb-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${project.progress}%` }}
                  className="bg-brand-accent h-full"
                />
              </div>
              <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-brand-text-secondary">
                <span>Integrity</span>
                <span>{project.progress}%</span>
              </div>
            </motion.div>
          )) : (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-brand-border rounded-lg">
               <p className="text-brand-text-secondary font-mono text-xs">NO PUBLIC SYSTEMS REGISTERED</p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 sm:px-16 py-12 border-t border-brand-border flex justify-between items-center bg-brand-bg">
        <div className="flex items-center gap-2 opacity-50">
           <span className="text-xs font-bold tracking-tighter text-brand-accent">CORE.OS</span>
        </div>
        <div className="flex gap-8 text-[9px] font-mono uppercase tracking-[0.2em] text-brand-text-secondary">
           <span>TLS_SECURE</span>
           <span>MQTT_ENABLED</span>
        </div>
      </footer>
    </div>
  );
}
