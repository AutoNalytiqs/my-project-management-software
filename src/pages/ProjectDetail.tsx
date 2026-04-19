import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, onSnapshot, updateDoc, collection, addDoc, serverTimestamp, deleteDoc, query, onSnapshot as onSnapshotColl } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { useAuth } from '../App';
import { 
  ArrowLeft, FileText, Download, Trash2, Upload, 
  Settings, Activity, CheckCircle2, Cloud, HardDrive,
  Cpu, Signal, Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatBytes } from '../lib/utils';
import mqtt from 'mqtt';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [files, setFiles] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // MQTT State
  const [mqttStatus, setMqttStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [commandText, setCommandText] = useState('');
  const mqttClient = useRef<mqtt.MqttClient | null>(null);

  useEffect(() => {
    if (!id || !user) return;

    const unsubProject = onSnapshot(doc(db, 'projects', id), (doc) => {
      if (doc.exists()) {
        setProject({ id: doc.id, ...doc.data() });
      } else {
        navigate('/dashboard');
      }
    });

    const unsubFiles = onSnapshotColl(query(collection(db, 'projects', id, 'files')), (snapshot) => {
      setFiles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubProject();
      unsubFiles();
    };
  }, [id, user, navigate]);

  // MQTT Simulation
  useEffect(() => {
    if (!project?.mqttTopic) return;

    setMqttStatus('connecting');
    const client = mqtt.connect('wss://broker.hivemq.com:8884/mqtt');
    mqttClient.current = client;

    client.on('connect', () => {
      setMqttStatus('connected');
      client.subscribe(project.mqttTopic);
    });

    client.on('message', (topic, message) => {
      setLastMessage(message.toString());
    });

    client.on('error', () => {
      setMqttStatus('disconnected');
    });

    return () => {
      client.end();
      mqttClient.current = null;
    };
  }, [project?.mqttTopic]);

  const sendCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mqttClient.current || !commandText.trim() || !project?.mqttTopic) return;
    
    mqttClient.current.publish(project.mqttTopic, commandText);
    setCommandText('');
  };

  const updateProgress = async (val: number) => {
    if (!id) return;
    await updateDoc(doc(db, 'projects', id), {
      progress: val,
      updatedAt: serverTimestamp()
    });
  };

  const updateStatus = async (status: string) => {
    if (!id) return;
    await updateDoc(doc(db, 'projects', id), {
      status,
      updatedAt: serverTimestamp()
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id || !user) return;

    setUploading(true);
    try {
      const storageRef = ref(storage, `projects/${id}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);

      await addDoc(collection(db, 'projects', id, 'files'), {
        name: file.name,
        url: url,
        size: file.size,
        type: file.type,
        projectId: id,
        uploaderId: user.uid,
        createdAt: serverTimestamp(),
        storagePath: storageRef.fullPath
      });
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteFile = async (fileId: string, storagePath: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, 'projects', id, 'files', fileId));
      const storageRef = ref(storage, storagePath);
      await deleteObject(storageRef);
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex justify-between items-center">
        <Link to="/dashboard" className="flex items-center gap-2 text-brand-text-secondary hover:text-brand-accent transition-colors group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-mono uppercase tracking-widest">Back to Console</span>
        </Link>
        <div className="flex gap-2">
          <button 
            disabled className="bg-transparent border border-brand-border text-brand-text-secondary px-4 py-2 rounded-md font-semibold text-xs opacity-50 cursor-not-allowed">
            System Config
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-brand-sidebar border border-brand-border p-6 rounded-lg">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-brand-text-primary uppercase tracking-tight">{project.name}</h1>
                <p className="text-[11px] font-mono text-brand-text-secondary uppercase mt-1">UUID: {id?.toUpperCase()}</p>
              </div>
              <div className={cn(
                "px-2 py-0.5 rounded border text-[10px] font-mono uppercase",
                project.isPublic ? "border-brand-success/30 text-brand-success" : "border-brand-warning/30 text-brand-warning"
              )}>
                {project.isPublic ? 'Public_Relay' : 'Private_Node'}
              </div>
            </div>

            <p className="text-sm text-brand-text-secondary leading-relaxed mb-6">
              {project.description || 'No system manual initialized for this asset.'}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-t border-brand-border/30">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold text-brand-text-secondary uppercase">Status</span>
                <select 
                  value={project.status}
                  onChange={(e) => updateStatus(e.target.value)}
                  className="bg-transparent text-xs font-bold text-brand-accent focus:outline-none uppercase"
                >
                  <option value="planning" className="bg-brand-sidebar">Planning</option>
                  <option value="in-progress" className="bg-brand-sidebar">In Progress</option>
                  <option value="completed" className="bg-brand-sidebar">Completed</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold text-brand-text-secondary uppercase">Registry</span>
                <span className="text-xs font-mono">{project.createdAt?.toDate().toLocaleDateString() || '--/--'}</span>
              </div>
              <div className="flex flex-col gap-1 text-right md:text-left">
                <span className="text-[9px] font-bold text-brand-text-secondary uppercase">Progress</span>
                <span className="text-xs font-mono text-brand-accent">{project.progress}%</span>
              </div>
            </div>
          </div>

          {/* Progress Visualizer */}
          <div className="bg-brand-sidebar border border-brand-border p-6 rounded-lg">
            <div className="flex justify-between items-center mb-4">
               <span className="text-[10px] font-bold text-brand-text-secondary uppercase tracking-widest">System Load / Completion</span>
            </div>
            <div className="relative h-2 bg-brand-bg rounded-full overflow-hidden mb-6">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${project.progress}%` }}
                className="absolute inset-y-0 left-0 bg-brand-accent shadow-[0_0_8px_var(--color-brand-accent)]"
              />
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={project.progress}
                onChange={(e) => updateProgress(parseInt(e.target.value))}
                className="absolute inset-0 opacity-0 cursor-pointer w-full"
              />
            </div>
          </div>

          {/* Files Card */}
          <div className="bg-brand-sidebar border border-brand-border rounded-lg overflow-hidden">
            <div className="p-4 border-b border-brand-border flex justify-between items-center bg-brand-sidebar/50">
              <span className="text-[10px] uppercase font-bold text-brand-text-secondary tracking-widest">Asset Repository</span>
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="text-[10px] font-bold text-brand-accent uppercase hover:underline"
              >
                {uploading ? 'UPLOADING...' : '+ Upload Asset'}
              </button>
              <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
            </div>
            <div className="divide-y divide-brand-border">
              {files.map((file) => (
                <div key={file.id} className="flex justify-between items-center p-3 hover:bg-brand-bg/30 transition-colors group">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-brand-text-secondary" />
                    <div>
                      <p className="text-[13px] font-medium text-brand-text-primary">{file.name}</p>
                      <p className="text-[10px] font-mono text-brand-text-secondary uppercase">{formatBytes(file.size)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <a href={file.url} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-brand-accent hover:underline">Download</a>
                    <button onClick={() => handleDeleteFile(file.id, file.storagePath)} className="text-brand-warning opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
              {files.length === 0 && (
                <div className="p-12 text-center text-brand-text-secondary font-mono text-[11px]">
                  ASSET_DRIVE_EMPTY
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          <div className="bg-brand-sidebar border border-brand-border p-4 rounded-lg">
            <div className="flex justify-between items-center border-b border-brand-border pb-2 mb-4">
              <span className="text-[10px] uppercase font-bold text-brand-text-secondary tracking-widest">MQTT Node State</span>
              <div className="flex items-center gap-1.5">
                <div className={cn(
                  "w-1.5 h-1.5 rounded-full shadow-[0_0_5px]",
                  mqttStatus === 'connected' ? "bg-brand-success shadow-brand-success" : "bg-brand-warning shadow-brand-warning"
                )} />
                <span className="text-[10px] font-mono uppercase text-brand-text-secondary">{mqttStatus}</span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-brand-bg p-3 rounded border border-brand-border">
                <p className="text-[9px] font-bold text-brand-text-secondary uppercase mb-1">Topic Path</p>
                <p className="text-[10px] font-mono break-all text-brand-text-primary">{project.mqttTopic}</p>
              </div>
              <div className="bg-brand-bg p-3 rounded border border-brand-border h-[120px] flex flex-col">
                <p className="text-[9px] font-bold text-brand-text-secondary uppercase mb-2">Live Telemetry</p>
                <div className="font-mono text-[10px] text-brand-text-secondary space-y-1 custom-scrollbar overflow-y-auto flex-1">
                  <p>[SYSTEM] Protocol_Active</p>
                  <p>[NETWORK] Subscribed_to_relay</p>
                  {lastMessage && <p className="text-brand-success">[DATA] RECV: {lastMessage}</p>}
                </div>
              </div>
              <form onSubmit={sendCommand} className="flex gap-2">
                <input 
                  value={commandText}
                  onChange={(e) => setCommandText(e.target.value)}
                  placeholder="CMD_INPUT" 
                  className="flex-1 bg-brand-bg border border-brand-border rounded px-2 py-1 text-[10px] font-mono focus:border-brand-accent outline-none"
                />
                <button 
                  type="submit"
                  className="bg-brand-accent text-brand-bg px-2 py-1 rounded text-[10px] font-bold uppercase hover:opacity-90"
                >
                  Send
                </button>
              </form>
            </div>
          </div>

          <div className="bg-brand-sidebar border border-brand-border p-4 rounded-lg">
             <button 
                onClick={async () => {
                  if (confirm("TERMINATE_PROJECT_RECORD?")) {
                    await deleteDoc(doc(db, 'projects', id!));
                    navigate('/dashboard');
                  }
                }}
                className="w-full bg-brand-bg border border-brand-warning/30 text-brand-warning text-[10px] font-bold uppercase py-2 rounded hover:bg-brand-warning/10 transition-colors"
             >
               Terminate Command
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
