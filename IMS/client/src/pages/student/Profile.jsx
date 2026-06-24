import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';

export default function StudentProfile() {
  const { user } = useAuth();
  return (
    <div>
      <h1 className="text-3xl font-black text-white mb-6">My Profile</h1>
      <div className="glass rounded-2xl p-8 max-w-lg">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-400 to-indigo-500 flex items-center justify-center text-2xl font-black">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-slate-400 text-sm">{user?.email}</p>
            <span className="inline-flex mt-1 px-2.5 py-0.5 text-xs bg-teal-500/20 text-teal-400 rounded-full border border-teal-500/30 capitalize">{user?.role}</span>
          </div>
        </div>
        <p className="text-slate-400 text-sm">Profile editing and resume upload coming soon.</p>
      </div>
    </div>
  );
}
