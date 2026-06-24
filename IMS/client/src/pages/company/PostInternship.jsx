import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { Send, Loader2 } from 'lucide-react';

export default function CompanyPostInternship() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ title: '', description: '', skills: '', stipend: '', duration: '', seats: 1, deadline: '' });

  const post = useMutation({
    mutationFn: (payload) => API.post('/internships', payload),
    onSuccess: () => { toast.success('Internship posted!'); setForm({ title: '', description: '', skills: '', stipend: '', duration: '', seats: 1, deadline: '' }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to post'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    post.mutate({ ...form, skills: form.skills.split(',').map(s => s.trim()), stipend: Number(form.stipend), seats: Number(form.seats) });
  };

  return (
    <div>
      <h1 className="text-3xl font-black text-white mb-2">Post Internship</h1>
      <p className="text-slate-400 mb-6">Create a new internship listing</p>

      <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 max-w-2xl space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Title</label>
          <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required placeholder="e.g. Frontend Developer Intern"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
          <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} required rows={4} placeholder="Describe the internship role..."
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 transition-all resize-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Skills Required (comma separated)</label>
          <input value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} required placeholder="React, Node.js, MongoDB"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 transition-all"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Stipend (₹/month)</label>
            <input type="number" value={form.stipend} onChange={e => setForm({...form, stipend: e.target.value})} placeholder="15000"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Duration</label>
            <input value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} required placeholder="3 Months"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Seats Available</label>
            <input type="number" min="1" value={form.seats} onChange={e => setForm({...form, seats: e.target.value})} required
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-orange-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Application Deadline</label>
            <input type="date" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} required
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-orange-500 transition-all"
            />
          </div>
        </div>
        <motion.button type="submit" disabled={post.isPending}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-rose-600 text-white font-semibold rounded-xl disabled:opacity-60 hover:shadow-lg hover:shadow-orange-500/25 transition-all"
        >
          {post.isPending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          {post.isPending ? 'Posting...' : 'Post Internship'}
        </motion.button>
      </form>
    </div>
  );
}
