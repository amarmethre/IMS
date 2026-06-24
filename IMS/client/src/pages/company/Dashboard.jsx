import { useAuth } from '../../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Briefcase, Users, BarChart3, ShieldAlert, CheckCircle2, Loader2 } from 'lucide-react';
import API from '../../services/api';

export default function CompanyDashboard() {
  const { user } = useAuth();

  const { data: companyProfile, isLoading } = useQuery({
    queryKey: ['company-profile'],
    queryFn: async () => {
      const { data } = await API.get('/company/profile');
      return data.data;
    },
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-orange-400" size={32} />
      </div>
    );
  }

  const cards = [
    { icon: Briefcase, label: 'Posted Internships', value: '—', color: 'bg-orange-500' },
    { icon: Users, label: 'Total Applicants', value: '—', color: 'bg-teal-500' },
    { icon: BarChart3, label: 'Acceptance Rate', value: '—', color: 'bg-indigo-500' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">Company Dashboard</h1>
        <p className="text-slate-400 mt-1">
          Welcome back, <span className="text-orange-400 font-bold">{user?.name}</span>
        </p>
      </div>

      {companyProfile && !companyProfile.verified ? (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 glass rounded-2xl p-5 mb-6 border border-red-500/30 bg-red-500/5"
        >
          <ShieldAlert size={22} className="text-red-400 flex-shrink-0" />
          <div>
            <p className="text-red-400 font-bold text-sm">Company not verified by admin</p>
            <p className="text-slate-400 text-xs mt-0.5">
              You won't be able to post internships until an admin verifies your company profile.
            </p>
          </div>
        </motion.div>
      ) : companyProfile?.verified ? (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 glass rounded-2xl p-5 mb-6 border border-green-500/30 bg-green-500/5"
        >
          <CheckCircle2 size={22} className="text-green-400 flex-shrink-0" />
          <div>
            <p className="text-green-400 font-bold text-sm">Company verified!</p>
            <p className="text-slate-400 text-xs mt-0.5">
              Your company profile has been verified. You can now post internship listings.
            </p>
          </div>
        </motion.div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map(({ icon: Icon, label, value, color }, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-6 flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon size={22} className="text-white" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{value}</div>
              <div className="text-slate-400 text-sm">{label}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
