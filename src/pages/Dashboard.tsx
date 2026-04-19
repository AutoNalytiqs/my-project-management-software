import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../App';
import { Plus, Search, Filter, ArrowRight, MoreHorizontal, Activity, PlusCircle, HardDrive, Signal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // New Project Form
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [logs, setLogs] = useState<{ id: string, msg: string, type: 'info' | 'data' | 'auth' | 'syst' }[]>([
    { id: '1', msg: 'Core system handshake established.', type: 'syst' },
    { id: '2', msg: 'Node relay active via wss://broker.hivemq.com', type: 'info' }
  ]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'projects'), where('ownerId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projectsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProjects(projectsData);
      setLoading(false);
      
      // Add a log entry when projects change
      setLogs(prev => [
        { id: Date.now().toString(), msg: `SYNC: Detected ${projectsData.length} active project nodes.`, type: 'syst' },
        ...prev.slice(0, 5)
      ]);
    });
    return unsubscribe;
  }, [user]);

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newName.trim()) return;

    try {
      await addDoc(collection(db, 'projects'), {
        name: newName,
        description: newDesc,
        status: 'planning',
        progress: 0,
        ownerId: user.uid,
        isPublic: isPublic,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        mqttTopic: `apex/project/${Math.random().toString(36).substring(7)}`
      });
      setNewName('');
      setNewDesc('');
      setIsPublic(false);
      setShowAddModal(false);
    } catch (error) {
      console.error('Failed to add project:', error);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tighter uppercase italic">Control Panel</h1>
          <p className="text-xs font-mono text-brand-text-secondary uppercase tracking-[0.2em]">Unified Operation Registry</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-transparent border border-brand-border text-brand-text-primary px-4 py-2 rounded-md font-bold text-xs hover:bg-brand-sidebar transition-colors uppercase tracking-widest">
            Export_Archive
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-brand-accent text-brand-bg px-5 py-2 rounded-md font-bold text-xs hover:opacity-90 transition-opacity uppercase tracking-widest flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New_Asset
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Left Card: Projects */}
        <div className="lg:col-span-2 bg-brand-sidebar border border-brand-border rounded-lg flex flex-col overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-brand-border flex justify-between items-center bg-brand-sidebar/40">
            <div className="flex items-center gap-2">
              <Activity className="w-3 h-3 text-brand-accent animate-pulse" />
              <span className="text-[10px] uppercase font-bold text-brand-text-secondary tracking-[0.2em]">Active Deployments ({projects.length})</span>
            </div>
            <div className="flex gap-2">
               <Search className="w-3.5 h-3.5 text-brand-text-secondary cursor-pointer hover:text-brand-accent transition-colors" />
               <Filter className="w-3.5 h-3.5 text-brand-text-secondary cursor-pointer hover:text-brand-accent transition-colors" />
            </div>
          </div>
          <div className="overflow-x-auto custom-scrollbar flex-1">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="text-left text-brand-text-secondary border-b border-brand-border bg-brand-bg/20">
                  <th className="p-4 font-bold uppercase tracking-tighter">Designation</th>
                  <th className="p-4 font-bold uppercase tracking-tighter">Status_Flag</th>
                  <th className="p-4 font-bold uppercase tracking-tighter">Integrity</th>
                  <th className="p-4 font-bold uppercase tracking-tighter">Node_ID</th>
                  <th className="p-4 font-bold uppercase tracking-tighter">Visibility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-brand-accent/5 transition-colors group">
                    <td className="p-4">
                      <Link to={`/project/${project.id}`} className="block">
                        <p className="font-bold text-brand-text-primary group-hover:text-brand-accent transition-colors uppercase tracking-tight">{project.name}</p>
                        <p className="text-[10px] font-mono text-brand-text-secondary truncate max-w-[180px] uppercase">{project.description || 'NO_DIRECTIVE_SET'}</p>
                      </Link>
                    </td>
                    <td className="p-4">
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded border uppercase flex items-center gap-1 w-fit",
                        project.status === 'planning' && 'border-brand-warning/20 text-brand-warning bg-brand-warning/5',
                        project.status === 'in-progress' && 'border-brand-success/20 text-brand-success bg-brand-success/5',
                        project.status === 'completed' && 'border-brand-accent/20 text-brand-accent bg-brand-accent/5',
                        project.status === 'archived' && 'border-brand-border text-brand-text-secondary bg-brand-sidebar'
                      )}>
                        <div className={cn(
                          "w-1 h-1 rounded-full",
                          project.status === 'planning' && 'bg-brand-warning',
                          project.status === 'in-progress' && 'bg-brand-success animate-pulse',
                          project.status === 'completed' && 'bg-brand-accent',
                          project.status === 'archived' && 'bg-brand-text-secondary'
                        )} />
                        {project.status === 'in-progress' ? 'Running' : project.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between text-[9px] font-mono text-brand-text-secondary uppercase">
                          <span>Progress</span>
                          <span>{project.progress}%</span>
                        </div>
                        <div className="h-1 bg-brand-bg rounded-full overflow-hidden w-28 border border-brand-border/20">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${project.progress}%` }}
                            className="h-full bg-brand-accent shadow-[0_0_8px_var(--color-brand-accent)]" 
                          />
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="font-mono text-[10px] text-brand-text-secondary bg-brand-bg px-2 py-1 rounded border border-brand-border group-hover:border-brand-accent/30 transition-colors">
                        {project.id.substring(0, 8).toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={cn(
                        "text-[9px] font-mono px-2 py-0.5 rounded border uppercase tracking-widest",
                        project.isPublic ? "border-brand-success/30 text-brand-success" : "border-brand-warning/30 text-brand-warning"
                      )}>
                        {project.isPublic ? 'PORTFOLIO' : 'PRIVATE'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {projects.length === 0 && !loading && (
            <div className="p-20 text-center flex flex-col items-center gap-4 bg-brand-bg/10">
              <PlusCircle className="w-8 h-8 text-brand-border" />
              <div className="space-y-1">
                <p className="text-brand-text-secondary font-mono text-[11px] uppercase tracking-widest">ZERO_ACTIVE_DEPLOYMENTS</p>
                <p className="text-brand-text-secondary text-[10px] opacity-60">Initialize your first commercial asset to begin telemetry.</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Files & Telemetry */}
        <div className="space-y-6">
          <div className="bg-brand-sidebar border border-brand-border rounded-lg p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-brand-border pb-3">
              <div className="flex items-center gap-2">
                <HardDrive className="w-3.5 h-3.5 text-brand-text-secondary" />
                <span className="text-[10px] uppercase font-bold text-brand-text-primary tracking-widest">Unified Registry</span>
              </div>
              <span className="text-[9px] font-mono text-brand-text-secondary uppercase">Storage_FS</span>
            </div>
            <div className="flex flex-col gap-3">
              <div className="group flex justify-between items-center bg-brand-bg/50 p-2.5 rounded border border-brand-border/40 hover:border-brand-accent/30 transition-all cursor-pointer">
                <div className="flex items-center gap-2">
                  <Activity className="w-3 h-3 text-brand-success" />
                  <span className="text-[11px] font-bold text-brand-text-primary uppercase tracking-tight">System_Log_Export.csv</span>
                </div>
                <ArrowRight className="w-3 h-3 text-brand-text-secondary group-hover:text-brand-accent transition-colors" />
              </div>
              <div className="group flex justify-between items-center bg-brand-bg/50 p-2.5 rounded border border-brand-border/40 hover:border-brand-accent/30 transition-all cursor-pointer">
                <div className="flex items-center gap-2">
                  <Activity className="w-3 h-3 text-brand-accent" />
                  <span className="text-[11px] font-bold text-brand-text-primary uppercase tracking-tight">Deployment_Manifest.json</span>
                </div>
                <ArrowRight className="w-3 h-3 text-brand-text-secondary group-hover:text-brand-accent transition-colors" />
              </div>
            </div>
            <div className="mt-2 p-6 border border-dashed border-brand-border/60 rounded-lg text-center flex flex-col items-center gap-2 bg-brand-bg/20 group hover:border-brand-accent/40 transition-colors">
               <Plus className="w-5 h-5 text-brand-text-secondary group-hover:text-brand-accent transition-colors" />
               <p className="text-brand-text-secondary font-mono text-[9px] uppercase tracking-widest">Drop Assets to Allocate</p>
            </div>
          </div>

          <div className="bg-brand-sidebar border border-brand-border rounded-lg p-5 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-brand-accent/30 to-transparent" />
            <div className="flex justify-between items-center border-b border-brand-border pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Signal className="w-3.5 h-3.5 text-brand-success" />
                <span className="text-[10px] uppercase font-bold text-brand-text-primary tracking-widest">Live Telemetry</span>
              </div>
              <div className="flex gap-1.5 items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-success shadow-[0_0_5px_var(--color-brand-success)] animate-pulse" />
                <span className="text-[9px] font-mono text-brand-success uppercase">Active</span>
              </div>
            </div>
            <div className="font-mono text-[10px] text-brand-text-secondary leading-relaxed h-[130px] overflow-y-auto custom-scrollbar pr-2 space-y-1">
               {logs.map(log => (
                 <p key={log.id} className="border-l border-brand-border pl-2 py-0.5">
                   <span className="opacity-40">[{new Date(parseInt(log.id)).toLocaleTimeString([], { hour12: false })}]</span>{' '}
                   <span className={cn(
                     "font-bold",
                     log.type === 'syst' && 'text-brand-accent',
                     log.type === 'data' && 'text-brand-success',
                     log.type === 'auth' && 'text-brand-warning',
                     log.type === 'info' && 'text-brand-text-primary'
                   )}>
                     {log.type.toUpperCase()}:
                   </span> {log.msg}
                 </p>
               ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Project Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-[#0A0A0A] border border-[#1F1F1F] rounded-lg shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-[#1F1F1F]">
                <h2 className="text-xl font-bold uppercase italic">Initialize Project</h2>
                <p className="text-xs font-mono text-[#8E9299] uppercase tracking-widest mt-1">Manual Asset Allocation</p>
              </div>
              <form onSubmit={handleAddProject} className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-[#333]">Designation</label>
                  <input 
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    type="text" 
                    placeholder="PROJECT_NAME" 
                    className="w-full bg-[#151619] border border-[#1F1F1F] p-3 text-sm focus:outline-none focus:border-[#E4E3E033] transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-[#333]">Directive Summary</label>
                  <textarea 
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="ALLOCATION_DETAILS..." 
                    rows={3}
                    className="w-full bg-[#151619] border border-[#1F1F1F] p-3 text-sm focus:outline-none focus:border-[#E4E3E033] transition-colors"
                  />
                </div>
                <div className="flex items-center justify-between p-4 bg-[#151619] rounded border border-[#1F1F1F]">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase">Public Repository</span>
                    <span className="text-[10px] font-mono text-[#8E9299] uppercase">Allow portfolio visibility</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setIsPublic(!isPublic)}
                    className={cn(
                      "w-12 h-6 rounded-full transition-colors relative",
                      isPublic ? "bg-[#E4E3E0]" : "bg-[#1F1F1F]"
                    )}
                  >
                    <motion.div 
                      animate={{ x: isPublic ? 24 : 2 }}
                      className={cn("absolute top-1 w-4 h-4 rounded-full", isPublic ? "bg-black" : "bg-[#8E9299]")} 
                    />
                  </button>
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-3 rounded text-sm font-mono text-[#8E9299] hover:bg-[#151619] transition-colors border border-transparent hover:border-[#1F1F1F]"
                  >
                    ABORT_CMD
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-3 rounded text-sm font-bold bg-[#E4E3E0] text-black hover:bg-white transition-colors"
                  >
                    EXECUTE_ALLOCATION
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
