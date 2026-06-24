import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../../services/api';
import { Search, MapPin, Clock, DollarSign, X, Send, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentBrowse() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['internships', search],
    queryFn: async () => { const { data } = await API.get(`/internships?search=${search}`); return data.data; },
  });

  const applyMutation = useMutation({
    mutationFn: (payload) => API.post('/applications', payload),
    onSuccess: () => {
      toast.success('Application submitted!');
      setSelected(null);
      queryClient.invalidateQueries(['my-applications']);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to apply'),
  });

  const handleApply = () => {
    if (!coverLetter.trim()) return toast.error('Please write a cover letter');
    applyMutation.mutate({ internshipId: selected._id, coverLetter, resumeUrl: resumeUrl.trim() || 'N/A' });
  };

  const openModal = (intern) => {
    setSelected(intern);
    setCoverLetter('');
    setResumeUrl('');
  };

  return (
    <div>
      <h1 className="text-3xl font-black text-white mb-2">Browse Internships</h1>
      <p className="text-slate-400 mb-6">Find your perfect opportunity</p>

      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title, skill, company..."
          className="w-full pl-11 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin text-teal-400" size={32} /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data?.map((intern, i) => (
            <motion.div key={intern._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="glass rounded-2xl p-5 hover:border-teal-500/40 transition-all cursor-pointer group"
              onClick={() => setSelected(intern)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-700 flex items-center justify-center font-bold text-teal-400">
                    {intern.company?.companyName?.[0] || '?'}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">{intern.title}</h3>
                    <p className="text-slate-400 text-xs">{intern.company?.companyName}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${intern.status === 'open' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {intern.status}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {intern.skills?.slice(0, 3).map(s => (
                  <span key={s} className="text-xs px-2 py-1 rounded-md bg-teal-500/10 text-teal-400 border border-teal-500/20">{s}</span>
                ))}
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-400">
                {intern.stipend && <span className="flex items-center gap-1"><DollarSign size={12} />₹{intern.stipend}/mo</span>}
                <span className="flex items-center gap-1"><Clock size={12} />{intern.duration}</span>
                <span className="flex items-center gap-1"><MapPin size={12} />{intern.company?.location}</span>
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={e => { e.stopPropagation(); openModal(intern); }}
                className="mt-4 w-full py-2 bg-teal-500/20 hover:bg-teal-500/30 text-teal-400 rounded-lg text-sm font-medium transition-all"
              >
                Apply Now
              </motion.button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Apply Modal */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">Apply for {selected.title}</h2>
                <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white"><X size={20} /></button>
              </div>
              <div className="flex items-center gap-3 mb-4 p-3 bg-slate-800/60 rounded-xl border border-slate-700">
                <div className="w-8 h-8 rounded-lg bg-teal-500/20 flex items-center justify-center font-bold text-teal-400 text-sm flex-shrink-0">
                  {selected.company?.companyName?.[0]}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{selected.title}</p>
                  <p className="text-slate-400 text-xs">{selected.company?.companyName} · {selected.duration}</p>
                </div>
              </div>

              <div className="mb-3">
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Resume URL <span className="text-slate-500">(optional)</span></label>
                <input
                  value={resumeUrl}
                  onChange={e => setResumeUrl(e.target.value)}
                  placeholder="https://drive.google.com/your-resume or LinkedIn URL"
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all text-sm"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Cover Letter <span className="text-red-400">*</span></label>
                <textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)}
                  placeholder="Tell them why you're the best fit for this role..."
                  rows={5}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all resize-none"
                />
              </div>

              <motion.button onClick={handleApply} disabled={applyMutation.isPending}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="w-full py-3 bg-gradient-to-r from-teal-500 to-indigo-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2"
              >
                {applyMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                {applyMutation.isPending ? 'Submitting...' : 'Submit Application'}
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
