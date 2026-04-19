import { useState, useEffect } from 'react';
import { collectionGroup, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../App';
import { FileText, Download, ExternalLink, HardDrive, Search } from 'lucide-react';
import { formatBytes } from '../lib/utils';
import { motion } from 'motion/react';

export default function Files() {
  const { user } = useAuth();
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user) return;

    // Use collectionGroup to get all 'files' subcollections
    // uploaderId must match current user
    const q = query(collectionGroup(db, 'files'), where('uploaderId', '==', user.uid));
    
    // Note: Collection Group queries require an index if we add orderBy.
    // For now, simple fetch.
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFiles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tighter uppercase italic">Unified Registry</h1>
          <p className="text-xs font-mono text-brand-text-secondary uppercase tracking-[0.2em]">Global Asset Storage_FS</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-secondary" />
          <input 
            type="text" 
            placeholder="FILTER_BY_NAME..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-brand-sidebar border border-brand-border rounded-md pl-10 pr-4 py-2 text-xs font-mono focus:border-brand-accent outline-none w-64 transition-all"
          />
        </div>
      </header>

      <div className="bg-brand-sidebar border border-brand-border rounded-lg overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="text-left text-brand-text-secondary border-b border-brand-border bg-brand-bg/20 uppercase font-bold text-[10px] tracking-widest">
                <th className="p-4">Designation</th>
                <th className="p-4">Capacity</th>
                <th className="p-4">Extension</th>
                <th className="p-4">Allocation_Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/40">
              {filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-brand-accent/5 transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-brand-bg border border-brand-border flex items-center justify-center">
                        <FileText className="w-4 h-4 text-brand-accent" />
                      </div>
                      <div>
                        <p className="font-bold text-brand-text-primary group-hover:text-brand-accent transition-colors uppercase tracking-tight">{file.name}</p>
                        <p className="text-[10px] font-mono text-brand-text-secondary uppercase">PID: {file.projectId?.substring(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-[11px] text-brand-text-secondary">
                    {formatBytes(file.size)}
                  </td>
                  <td className="p-4">
                    <span className="text-[10px] font-mono bg-brand-bg px-2 py-0.5 rounded border border-brand-border uppercase">
                      {file.type?.split('/')[1] || 'DATA'}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-[11px] text-brand-text-secondary">
                    {file.createdAt?.toDate().toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <a 
                      href={file.url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-brand-bg border border-brand-border text-brand-text-primary px-3 py-1.5 rounded text-[10px] font-bold uppercase hover:bg-brand-border transition-colors shadow-sm"
                    >
                      <Download className="w-3 h-3" />
                      Download
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredFiles.length === 0 && !loading && (
          <div className="p-24 text-center flex flex-col items-center gap-4 bg-brand-bg/10">
            <HardDrive className="w-10 h-10 text-brand-border" />
            <div className="space-y-1">
              <p className="text-brand-text-secondary font-mono text-[12px] uppercase tracking-widest">REGISTRY_EMPTY</p>
              <p className="text-brand-text-secondary text-[10px] opacity-60">No commercial assets detected in global storage cluster.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
