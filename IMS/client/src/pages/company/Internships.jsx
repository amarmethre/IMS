import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import API from '../../services/api';
import { Briefcase, Users, Clock, MapPin, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function CompanyInternships() {
  const queryClient = useQueryClient();

  const { data: internships, isLoading } = useQuery({
    queryKey: ['company-internships'],
    queryFn: async () => {
      // Fetch all internships, then filter by the company's posted ones
      const { data } = await API.get('/internships?limit=100');
      return data.data;
    },
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, status }) => API.put(`/internships/${id}`, { status }),
    onSuccess: () => { toast.success('Status updated'); queryClient.invalidateQueries(['company-internships']); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange-400" size={32} /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-black text-white">My Internships</h1>
          <p className="text-slate-400 mt-1">{internships?.length || 0} listing{internships?.length !== 1 ? 's' : ''} posted</p>
        </div>
      </div>

      {!internships || internships.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center text-slate-500">
          <Briefcase size={48} className="mx-auto mb-4 opacity-40" />
          <p className="text-lg font-medium">No internships posted yet</p>
          <p className="text-sm mt-1">Go to "Post Internship" to create your first listing</p>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map((intern, i) => (
            <motion.div key={intern._id}
              initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-5"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-white text-lg">{intern.title}</h3>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${intern.status === 'open' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                      {intern.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {intern.skills?.map(s => (
                      <span key={s} className="text-xs px-2 py-0.5 rounded-md bg-orange-500/10 text-orange-400 border border-orange-500/20">{s}</span>
                    ))}
                  </div>

                  <div className="flex items-center gap-5 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Users size={12} />{intern.applicants?.length || 0} applicants</span>
                    <span className="flex items-center gap-1"><Clock size={12} />{intern.duration}</span>
                    {intern.stipend && <span className="flex items-center gap-1">₹{intern.stipend}/mo</span>}
                    <span className="flex items-center gap-1"><MapPin size={12} />{intern.company?.location}</span>
                    <span>Deadline: {new Date(intern.deadline).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                  <button
                    onClick={() => toggleStatus.mutate({ id: intern._id, status: intern.status === 'open' ? 'closed' : 'open' })}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
                    ${intern.status === 'open' ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'}`}
                  >
                    {intern.status === 'open' ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                    {intern.status === 'open' ? 'Close' : 'Reopen'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
