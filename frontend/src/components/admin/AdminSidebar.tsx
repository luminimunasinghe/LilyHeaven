import { NavLink } from 'react-router-dom';
import { ExternalLink, LayoutDashboard, LogOut, Package, Tags } from 'lucide-react';
import Logo from '../common/Logo';

const items = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
];

export default function AdminSidebar({ username, onLogout, onNavigate }: { username: string; onLogout: () => void; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-white p-4">
      <div className="px-2 py-2"><Logo to="/admin/dashboard" subtitle="Admin" /></div>
      <nav className="mt-6 flex flex-1 flex-col gap-1" aria-label="Admin">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onNavigate} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-pistachio text-ink' : 'text-ink-soft hover:bg-pear'}`}>
            <Icon className="h-5 w-5" /> {label}
          </NavLink>
        ))}
        <a href={import.meta.env.BASE_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-pear">
          <ExternalLink className="h-5 w-5" /> View shop
        </a>
      </nav>
      <div className="border-t border-line pt-4">
        <p className="px-3 text-xs text-ink-faint">Signed in as</p>
        <p className="truncate px-3 pb-2 text-sm font-medium">{username}</p>
        <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-[#fdf1ef] hover:text-[#b4493f]">
          <LogOut className="h-5 w-5" /> Log out
        </button>
      </div>
    </div>
  );
}
