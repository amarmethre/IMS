import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { FileText, Plus, X, Loader2, CheckCircle2 } from 'lucide-react';

export default function StudentReports() {
  const [show, setShow] = useState(false);
  const [week, setWeek] = useState('');
  const [internshipId, setInternshipId] = useState('');
  const [content, setContent] = useState('');
  const queryClient = useQueryClient();

  const { data: reports, isLoading } = useQuery({
    queryKey: ['my-reports'],
    queryFn: async () => { const { data } = await API.get('/reports/mine'); return data.data; },
  });

  const { data: apps } = useQuery({
    queryKey: ['my-applications'],
    queryFn: async () => { const { data } = await API.get('/applications/mine'); return data.data; },
  });
  const acceptedApps = apps?.filter(a => a.status === 'accepted') || [];

  const submit = useMutation({
    mutationFn: (payload) => API.post('/reports', payload),
    onSuccess: () => {
      toast.success('Report submitted!');
      setShow(false); setWeek(''); setContent('');
      queryClient.invalidateQueries(['my-reports']);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-teal-400" size={32} /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-black text-white">Weekly Reports</h1>
          <p className="text-slate-400 mt-1">Submit & track your progress reports</p>
        </div>
        <motion.button onClick={() => setShow(true)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-600 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-teal-500/25 transition-all"
        >
          <Plus size={16} /> New Report
        </motion.button>
      </div>

      {reports?.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center text-slate-500">
          <FileText size={48} className="mx-auto mb-4 opacity-40" />
          <p>No reports submitted yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports?.map((r, i) => (
            <motion.div key={r._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-white">Week {r.week} — {r.internship?.title}</h3>
                {r.facultyApproved ? (
                  <span className="flex items-center gap-1 text-green-400 text-xs"><CheckCircle2 size={14} /> Approved</span>
                ) : (
                  <span className="text-xs text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full">Pending Review</span>
                )}
              </div>
              <p className="text-slate-400 text-sm line-clamp-2">{r.content}</p>
              {r.facultyFeedback && (
                <div className="mt-3 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
                  <p className="text-xs text-indigo-400 font-medium mb-1">Faculty Feedback</p>
                  <p className="text-sm text-slate-300">{r.facultyFeedback}</p>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Submit Modal */}
      {show && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShow(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Submit Weekly Report</h2>
              <button onClick={() => setShow(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-300 mb-1.5 block">Internship</label>
                <select value={internshipId} onChange={e => setInternshipId(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select internship</option>
                  {acceptedApps.map(a => (
                    <option key={a._id} value={a.internship?._id}>{a.internship?.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-1.5 block">Week Number</label>
                <input type="number" value={week} onChange={e => setWeek(e.target.value)} min="1" placeholder="e.g. 1"
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-1.5 block">Report Content</label>
                <textarea value={content} onChange={e => setContent(e.target.value)} rows={5} placeholder="Describe what you did this week..."
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 resize-none"
                />
              </div>
              <motion.button onClick={() => submit.mutate({ internshipId, week: Number(week), content })}
                disabled={submit.isPending || !week || !content || !internshipId}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="w-full py-3 bg-gradient-to-r from-teal-500 to-indigo-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submit.isPending ? <Loader2 size={18} className="animate-spin" /> : null}
                Submit Report
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
