import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import API from '../../services/api';
import { Loader2, ShieldCheck, ShieldX } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => { const { data } = await API.get('/admin/users'); return data.data; },
  });

  const toggle = useMutation({
    mutationFn: ({ id, isVerified }) => API.patch(`/admin/users/${id}/status`, { isVerified }),
    onSuccess: () => { toast.success('User status updated'); queryClient.invalidateQueries(['admin-users']); },
  });

  const roleColor = { student: 'text-teal-400 bg-teal-500/10 border-teal-500/30', faculty: 'text-violet-400 bg-violet-500/10 border-violet-500/30', company: 'text-orange-400 bg-orange-500/10 border-orange-500/30', admin: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' };

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-yellow-400" size={32} /></div>;

  return (
    <div>
      <h1 className="text-3xl font-black text-white mb-6">User Management</h1>
      <div className="glass rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-700">
            <tr>
              {['Name', 'Email', 'Role', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3.5 text-slate-400 font-medium text-xs uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {data?.map((user, i) => (
              <motion.tr key={user._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                className="hover:bg-slate-800/50 transition-colors"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-slate-700 ${roleColor[user.role]?.split(' ')[0]}`}>
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                    <span className="font-medium text-white">{user.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-slate-400">{user.email}</td>
                <td className="px-5 py-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs border capitalize ${roleColor[user.role]}`}>{user.role}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs ${user.isVerified ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {user.isVerified ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <button onClick={() => toggle.mutate({ id: user._id, isVerified: !user.isVerified })}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                    ${user.isVerified ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'}`}
                  >
                    {user.isVerified ? <><ShieldX size={12} /> Deactivate</> : <><ShieldCheck size={12} /> Activate</>}
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
