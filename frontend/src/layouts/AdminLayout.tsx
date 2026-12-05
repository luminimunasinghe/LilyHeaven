import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import AdminSidebar from '../components/admin/AdminSidebar';
import { useAuth } from '../context/AuthContext';
import { LilyMark } from '../components/common/Logo';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const handleLogout = () => { logout(); navigate('/admin', { replace: true }); };

  return (
    <div className="min-h-screen bg-vanilla lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line lg:block">
        <AdminSidebar username={user?.username ?? ''} onLogout={handleLogout} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 shadow-lift"><AdminSidebar username={user?.username ?? ''} onLogout={handleLogout} onNavigate={() => setOpen(false)} /></aside>
        </div>
      )}

      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-vanilla/90 px-4 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-full p-2 hover:bg-pear"><Menu className="h-6 w-6" /></button>
        <LilyMark className="h-7 w-7" /><span className="font-display text-lg font-semibold">Lily Heaven Admin</span>
      </header>

      <main className="mx-auto max-w-5xl p-4 sm:p-8"><Outlet /></main>
    </div>
  );
}
