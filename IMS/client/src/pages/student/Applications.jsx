import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import API from '../../services/api';
import { Loader2, Inbox } from 'lucide-react';

export default function StudentApplications() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: async () => { const { data } = await API.get('/applications/mine'); return data.data; },
  });

  const statusColor = { pending: 'bg-yellow-500/20 text-yellow-400', shortlisted: 'bg-indigo-500/20 text-indigo-400', accepted: 'bg-green-500/20 text-green-400', rejected: 'bg-red-500/20 text-red-400' };

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-teal-400" size={32} /></div>;

  return (
    <div>
      <h1 className="text-3xl font-black text-white mb-2">My Applications</h1>
      <p className="text-slate-400 mb-6">Track all your internship applications</p>

      {data?.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center text-slate-500">
          <Inbox size={48} className="mx-auto mb-4 opacity-40" />
          <p className="text-lg font-medium">No applications yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data?.map((app, i) => (
            <motion.div key={app._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-white">{app.internship?.title}</h3>
                  <p className="text-slate-400 text-sm">{app.internship?.company?.companyName}</p>
                </div>
                <span className={`text-sm px-3 py-1 rounded-full font-medium ${statusColor[app.status]}`}>{app.status}</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span>Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                <span>Faculty: {app.facultyApproval?.status || 'pending'}</span>
                {app.companyFeedback && <span>Feedback: {app.companyFeedback}</span>}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
