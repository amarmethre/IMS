import { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, PlusCircle, Briefcase, Users, Bell, ChevronLeft, ChevronRight, LogOut, ShieldAlert } from 'lucide-react';
import NotificationDropdown from '../components/NotificationDropdown';
import { useQuery } from '@tanstack/react-query';
import API from '../services/api';
import Footer from '../components/Footer';

const navItems = [
  { to: '/company', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/company/post', icon: PlusCircle, label: 'Post Internship' },
  { to: '/company/internships', icon: Briefcase, label: 'My Internships' },
  { to: '/company/applicants', icon: Users, label: 'Applicants' },
];

export default function CompanyLayout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const { data: companyProfile } = useQuery({
    queryKey: ['company-profile'],
    queryFn: async () => {
      const { data } = await API.get('/company/profile');
      return data.data;
    },
    staleTime: 0,
    retry: false,
  });

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <motion.aside animate={{ width: collapsed ? 68 : 240 }} transition={{ duration: 0.25 }}
        className="flex flex-col h-full bg-slate-900 border-r border-slate-800 overflow-hidden flex-shrink-0"
      >
        <div className="flex items-center gap-3 px-4 h-16 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-black text-sm">I</span>
          </div>
          <AnimatePresence>{!collapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="font-bold text-white">IMS Company</motion.span>}</AnimatePresence>
        </div>
        <nav className="flex-1 py-4 space-y-1 px-2">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${isActive ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <Icon size={18} className="flex-shrink-0" />
              <AnimatePresence>{!collapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm font-medium whitespace-nowrap">{label}</motion.span>}</AnimatePresence>
            </NavLink>
          ))}
        </nav>
        <div className="p-2 border-t border-slate-800">
          <button onClick={async () => { await logout(); navigate('/login'); }} className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-slate-400 hover:bg-red-500/20 hover:text-red-400 transition-all">
            <LogOut size={18} className="flex-shrink-0" />
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </motion.aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 flex-shrink-0">
          <button className="text-slate-400 hover:text-white" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
          <div className="flex items-center gap-3">
            {companyProfile && companyProfile.verified === false && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold"
              >
                <ShieldAlert size={14} />
                Company not verified by admin
              </motion.div>
            )}
            <div className="relative">
              <button onClick={() => setNotifOpen(!notifOpen)} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"><Bell size={20} /></button>
              <AnimatePresence>{notifOpen && <NotificationDropdown onClose={() => setNotifOpen(false)} />}</AnimatePresence>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center">
                <span className="text-xs font-bold text-white">{user?.name?.[0]?.toUpperCase()}</span>
              </div>
              <span className="text-sm text-slate-300 hidden sm:block">{user?.name}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 flex flex-col">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex-1">
            <Outlet />
          </motion.div>
          <Footer />
        </main>
      </div>
    </div>
  );
}
