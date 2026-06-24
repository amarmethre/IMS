import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import API from '../../services/api';
import { Loader2, CheckCircle2, XCircle, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminCompanies() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['pending-companies'],
    queryFn: async () => { const { data } = await API.get('/admin/companies/pending'); return data.data; },
  });

  const verify = useMutation({
    mutationFn: ({ id, verified }) => API.patch(`/admin/companies/${id}/verify`, { verified }),
    onSuccess: () => { toast.success('Company status updated'); queryClient.invalidateQueries(['pending-companies']); },
  });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-yellow-400" size={32} /></div>;

  return (
    <div>
      <h1 className="text-3xl font-black text-white mb-2">Company Verification</h1>
      <p className="text-slate-400 mb-6">Review and approve company registrations</p>

      {data?.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center text-slate-500">
          <Building2 size={48} className="mx-auto mb-4 opacity-40" />
          <p>No pending companies</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data?.map((company, i) => (
            <motion.div key={company._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-5 flex items-center justify-between"
            >
              <div>
                <h3 className="font-bold text-white">{company.companyName}</h3>
                <p className="text-slate-400 text-sm">{company.userId?.email} • {company.industry} • {company.location}</p>
                <p className="text-slate-500 text-xs mt-1">Registered: {new Date(company.userId?.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => verify.mutate({ id: company._id, verified: true })}
                  className="flex items-center gap-1.5 px-3 py-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg text-sm font-medium transition-all"
                >
                  <CheckCircle2 size={14} /> Approve
                </button>
                <button onClick={() => verify.mutate({ id: company._id, verified: false })}
                  className="flex items-center gap-1.5 px-3 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-sm font-medium transition-all"
                >
                  <XCircle size={14} /> Reject
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
