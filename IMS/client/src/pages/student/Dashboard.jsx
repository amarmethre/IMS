import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, ClipboardCheck, CheckCircle2, Clock, TrendingUp } from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, color, delay }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="glass rounded-2xl p-6 flex items-center gap-4 hover:border-slate-600 transition-all"
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon size={22} className="text-white" />
    </div>
    <div>
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-slate-400 text-sm">{label}</div>
    </div>
  </motion.div>
);

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data: apps } = useQuery({
    queryKey: ['my-applications'],
    queryFn: async () => { const { data } = await API.get('/applications/mine'); return data.data; },
  });

  const applied = apps?.length || 0;
  const shortlisted = apps?.filter(a => a.status === 'shortlisted').length || 0;
  const accepted = apps?.filter(a => a.status === 'accepted').length || 0;
  const pending = apps?.filter(a => a.status === 'pending').length || 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">
          Hello, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-slate-400 mt-1">Here's your internship journey at a glance.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Briefcase} label="Applied" value={applied} color="bg-teal-500" delay={0} />
        <StatCard icon={Clock} label="Pending" value={pending} color="bg-yellow-500" delay={0.05} />
        <StatCard icon={TrendingUp} label="Shortlisted" value={shortlisted} color="bg-indigo-500" delay={0.1} />
        <StatCard icon={CheckCircle2} label="Accepted" value={accepted} color="bg-green-500" delay={0.15} />
      </div>

      <div className="glass rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white mb-4">Recent Applications</h2>
        {!apps || apps.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Briefcase size={40} className="mx-auto mb-3 opacity-40" />
            <p>No applications yet.</p>
            <p className="text-sm mt-1">Browse internships and apply to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {apps.slice(0, 5).map((app, i) => (
              <motion.div key={app._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-4 bg-slate-800/60 rounded-xl border border-slate-700/50"
              >
                <div>
                  <p className="font-semibold text-white text-sm">{app.internship?.title}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{app.internship?.company?.companyName}</p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium
                  ${app.status === 'accepted' ? 'bg-green-500/20 text-green-400' :
                  app.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                  app.status === 'shortlisted' ? 'bg-indigo-500/20 text-indigo-400' :
                  'bg-yellow-500/20 text-yellow-400'}`}
                >
                  {app.status}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
