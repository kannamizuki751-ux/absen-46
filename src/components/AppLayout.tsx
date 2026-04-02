import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Profile } from '../types';
import { 
  LayoutDashboard, 
  UserCheck, 
  Users, 
  FileText, 
  Database, 
  LogOut, 
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

interface AppLayoutProps {
  profile: Profile | null;
}

export default function AppLayout({ profile }: AppLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/app', icon: LayoutDashboard, roles: ['admin', 'teacher'] },
    { name: 'Absensi Guru', path: '/app/absensi-guru', icon: UserCheck, roles: ['admin', 'teacher'] },
    { name: 'Absensi Siswa', path: '/app/absensi-siswa', icon: Users, roles: ['admin', 'teacher'] },
    { 
      name: 'Rekap Absensi', 
      path: '/app/rekap', 
      icon: FileText, 
      roles: ['admin', 'teacher'],
      submenu: [
        { name: 'Absensi Siswa', path: '/app/rekap/siswa', roles: ['admin', 'teacher'] },
        { name: 'Absensi Guru', path: '/app/rekap/guru', roles: ['admin'] },
      ]
    },
    { name: 'Data Siswa', path: '/app/data-siswa', icon: Database, roles: ['admin'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(profile?.role || ''));

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-slate-900 to-blue-900 text-white transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
          !isSidebarOpen && "-translate-x-full"
        )}
      >
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-500 p-1.5 rounded-lg">
              <UserCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">EduPresence</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="mt-6 px-4 space-y-1">
          {filteredMenu.map((item) => {
            const isActive = location.pathname === item.path || (item.submenu && location.pathname.startsWith(item.path));
            
            return (
              <div key={item.name}>
                <Link
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group",
                    isActive 
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" 
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-slate-400 group-hover:text-white")} />
                  <span className="font-medium">{item.name}</span>
                </Link>
                
                {item.submenu && isActive && (
                  <div className="ml-10 mt-1 space-y-1">
                    {item.submenu.filter(sub => sub.roles.includes(profile?.role || '')).map(sub => (
                      <Link
                        key={sub.name}
                        to={sub.path}
                        className={cn(
                          "block px-4 py-2 text-sm rounded-lg transition-all",
                          location.pathname === sub.path 
                            ? "text-sky-400 font-semibold" 
                            : "text-slate-500 hover:text-slate-300"
                        )}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 w-full p-6">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Logged in as</p>
            <p className="text-sm font-semibold truncate">{profile?.full_name}</p>
            <p className="text-[10px] text-sky-400 uppercase font-bold">{profile?.role}</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-40">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-slate-600">
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1"></div>

          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-slate-600 hover:text-red-600 font-medium transition-colors px-4 py-2 rounded-xl hover:bg-red-50"
          >
            <LogOut className="w-5 h-5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
