import { useAuth } from '../../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Users, ClipboardCheck, FileText, Loader2, ArrowRight } from 'lucide-react';
import API from '../../services/api';
import { Link } from 'react-router-dom';

export default function FacultyDashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['faculty-stats'],
    queryFn: async () => {
      const { data } = await API.get('/faculty/stats');
      return data.data;
    },
  });

  const cards = [
    {
      icon: Users,
      label: 'Total Mentees',
      value: stats?.totalMentees ?? '0',
      color: 'bg-violet-500',
      link: '/faculty/mentees'
    },
    {
      icon: ClipboardCheck,
      label: 'Pending Approvals',
      value: stats?.pendingApprovals ?? '0',
      color: 'bg-yellow-500',
      link: '/faculty/applications'
    },
    {
      icon: FileText,
      label: 'Reports to Review',
      value: stats?.reportsToReview ?? '0',
      color: 'bg-teal-500',
      link: '/faculty/reports'
    }
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-violet-400" size={32} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">Faculty Dashboard</h1>
        <p className="text-slate-400 mt-1">
          Welcome back, <span className="text-violet-400 font-bold">{user?.name}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {cards.map(({ icon: Icon, label, value, color, link }, i) => (
          <Link to={link} key={i}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="glass rounded-2xl p-6 flex items-center justify-between border border-slate-700/30 cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                  <Icon size={22} className="text-white" />
                </div>
                <div>
                  <div className="text-3xl font-black text-white">{value}</div>
                  <div className="text-slate-400 text-sm">{label}</div>
                </div>
              </div>
              <ArrowRight size={18} className="text-slate-500 hover:text-white transition-colors" />
            </motion.div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6 border border-slate-700/30"
        >
          <h2 className="text-lg font-bold text-white mb-4">Quick Navigation</h2>
          <div className="flex flex-col gap-3">
            <Link to="/faculty/mentees" className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors">
              <span className="text-sm font-medium text-slate-300">View Mentee Profiles</span>
              <ArrowRight size={16} className="text-slate-400" />
            </Link>
            <Link to="/faculty/applications" className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors">
              <span className="text-sm font-medium text-slate-300">Review Internship Applications</span>
              <ArrowRight size={16} className="text-slate-400" />
            </Link>
            <Link to="/faculty/reports" className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors">
              <span className="text-sm font-medium text-slate-300">Review Weekly Progress Reports</span>
              <ArrowRight size={16} className="text-slate-400" />
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6 border border-slate-700/30 flex flex-col justify-center items-center text-center p-8"
        >
          <div className="w-16 h-16 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400 mb-4">
            <Users size={28} />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">Mentees Management</h3>
          <p className="text-slate-400 text-sm max-w-sm mb-4">
            Keep track of your assigned students, approve their internship applications, and review their weekly progress reports.
          </p>
          <Link to="/faculty/mentees" className="btn bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2 px-5 rounded-xl transition-all">
            Get Started
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
