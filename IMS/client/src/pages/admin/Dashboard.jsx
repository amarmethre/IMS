import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import API from '../../services/api';
import { Users, Briefcase, ClipboardList, BarChart3, Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => { const { data } = await API.get('/admin/stats'); return data.data; },
  });

  const stats = [
    { icon: Users, label: 'Total Users', value: data?.users || 0, color: 'bg-teal-500' },
    { icon: Briefcase, label: 'Internships', value: data?.internships || 0, color: 'bg-indigo-500' },
    { icon: ClipboardList, label: 'Applications', value: data?.applications || 0, color: 'bg-orange-500' },
    { icon: BarChart3, label: 'Acceptance Rate', value: `${data?.acceptanceRate || 0}%`, color: 'bg-yellow-500' },
  ];

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-yellow-400" size={32} /></div>;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">Admin Dashboard</h1>
        <p className="text-slate-400 mt-1">System-wide overview</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, color }, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-6 flex items-center gap-4 hover:border-slate-600 transition-all"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}><Icon size={22} className="text-white" /></div>
            <div><div className="text-2xl font-black text-white">{value}</div><div className="text-slate-400 text-sm">{label}</div></div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
