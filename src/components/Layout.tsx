import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Briefcase, PlusCircle, Activity, HardDrive } from 'lucide-react';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import { useAuth } from '../App';

export default function Layout() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  const navItems = [
    { label: 'Project Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'File Repository', icon: HardDrive, path: '/files' },
  ];

  return (
    <div className="flex h-screen bg-brand-bg text-brand-text-primary">
      {/* Sidebar */}
      <aside className="w-[240px] bg-brand-sidebar border-r border-brand-border flex flex-col">
        <div className="p-6 border-b border-brand-border">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="font-sans font-extrabold text-xl tracking-tighter text-brand-accent">CORE.OS</span>
          </Link>
        </div>

        <nav className="flex-1 py-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-6 py-3 transition-all duration-200 text-sm font-medium",
                location.pathname === item.path 
                  ? "bg-brand-accent/10 text-brand-accent border-r-2 border-brand-accent" 
                  : "text-brand-text-secondary hover:text-brand-text-primary"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}
          <div className="nav-item opacity-50 px-6 py-3 text-sm font-medium cursor-not-allowed uppercase tracking-tighter">MQTT Infrastructure</div>
          <div className="nav-item opacity-50 px-6 py-3 text-sm font-medium cursor-not-allowed uppercase tracking-tighter">Portfolio Builder</div>
        </nav>

        <div className="p-6 border-t border-brand-border">
          <div className="text-[10px] uppercase font-bold text-brand-text-secondary tracking-wider mb-2">MQTT STATUS</div>
          <div className="flex items-center gap-2 text-sm">
             <div className="w-2 h-2 rounded-full bg-brand-success shadow-[0_0_8px_var(--color-brand-success)]" />
             <span className="font-mono text-xs">CONNECTED</span>
          </div>

          <div className="mt-8 flex items-center gap-3 opacity-60">
            <div className="w-8 h-8 rounded-full bg-brand-bg flex items-center justify-center border border-brand-border">
              <span className="text-xs font-mono">{user?.email?.[0].toUpperCase()}</span>
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-[10px] font-sans font-bold truncate">{user?.email?.split('@')[0].toUpperCase()}</p>
            </div>
            <button onClick={handleLogout} className="text-brand-text-secondary hover:text-brand-accent transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-brand-bg flex flex-col p-6 gap-6">
        <Outlet />
      </main>
    </div>
  );
}
