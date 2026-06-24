import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, ClipboardCheck, X, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';

export default function FacultyApplications() {
  const queryClient = useQueryClient();
  const [selectedApp, setSelectedApp] = useState(null);
  const [comment, setComment] = useState('');

  const { data: applications, isLoading } = useQuery({
    queryKey: ['faculty-applications'],
    queryFn: async () => {
      const { data } = await API.get('/faculty/applications');
      return data.data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ id, status, comment }) => {
      const { data } = await API.patch(`/applications/${id}/status`, { status, comment });
      return data;
    },
    onSuccess: () => {
      toast.success('Application reviewed successfully');
      queryClient.invalidateQueries(['faculty-applications']);
      queryClient.invalidateQueries(['faculty-stats']);
      setSelectedApp(null);
      setComment('');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to review application');
    },
  });

  const handleReview = (status) => {
    if (!selectedApp) return;
    reviewMutation.mutate({
      id: selectedApp._id,
      status,
      comment,
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status] || styles.pending}`}>
        {status}
      </span>
    );
  };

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
        <h1 className="text-3xl font-black text-white">Internship Applications</h1>
        <p className="text-slate-400 mt-1">Review and approve applications submitted by your mentees.</p>
      </div>

      {!applications || applications.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center border border-slate-700/30">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mx-auto mb-4">
            <ClipboardCheck size={28} />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">No Applications Found</h3>
          <p className="text-slate-400 max-w-sm mx-auto text-sm">
            None of your mentees have submitted internship applications yet.
          </p>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden border border-slate-700/30">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/50">
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Student</th>
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Internship / Company</th>
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Company Status</th>
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Faculty Approval</th>
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {applications.map((app, i) => (
                  <motion.tr
                    key={app._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="font-bold text-white">{app.student?.userId?.name}</div>
                      <div className="text-xs text-slate-400">{app.student?.userId?.email}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-violet-400">{app.internship?.title}</div>
                      <div className="text-xs text-slate-400">{app.internship?.company?.companyName}</div>
                    </td>
                    <td className="p-4">
                      <span className="capitalize text-slate-300 text-sm">{app.status}</span>
                    </td>
                    <td className="p-4">{getStatusBadge(app.facultyApproval?.status || 'pending')}</td>
                    <td className="p-4">
                      {app.facultyApproval?.status === 'pending' ? (
                        <button
                          onClick={() => {
                            setSelectedApp(app);
                            setComment(app.facultyApproval?.comment || '');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all shadow-lg shadow-violet-600/20"
                        >
                          Review
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedApp(app);
                            setComment(app.facultyApproval?.comment || '');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                        >
                          View Details
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Dialog */}
      <AnimatePresence>
        {selectedApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass border border-slate-700/50 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/50">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ClipboardCheck size={20} className="text-violet-400" />
                  Review Application
                </h3>
                <button
                  onClick={() => setSelectedApp(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
                <div className="grid grid-cols-2 gap-4 bg-slate-800/40 p-4 rounded-xl border border-slate-700/20">
                  <div>
                    <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Student</span>
                    <span className="text-white font-bold">{selectedApp.student?.userId?.name}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Company</span>
                    <span className="text-white font-bold">{selectedApp.internship?.company?.companyName}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Internship Title</span>
                    <span className="text-violet-400 font-bold">{selectedApp.internship?.title}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Cover Letter</h4>
                  <div className="p-4 bg-slate-800/30 border border-slate-700/30 rounded-xl text-slate-300 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {selectedApp.coverLetter}
                  </div>
                </div>

                {selectedApp.resumeUrl && (
                  <div className="flex items-center gap-2 text-sm text-violet-400 font-bold hover:underline">
                    <FileText size={16} />
                    <a href={selectedApp.resumeUrl} target="_blank" rel="noreferrer">
                      View Resume (External Link)
                    </a>
                  </div>
                )}

                {selectedApp.facultyApproval?.status === 'pending' ? (
                  <div>
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-2">
                      Review Remarks / Comments
                    </label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={3}
                      placeholder="Enter remarks or approval notes..."
                      className="w-full bg-slate-900 border border-slate-700/50 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-violet-500 resize-none transition-colors"
                    />
                  </div>
                ) : (
                  <div className="p-4 bg-slate-800/20 border border-slate-700/30 rounded-xl">
                    <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider mb-1">
                      Faculty Remarks / Decision
                    </span>
                    <div className="flex items-center gap-2 mb-2">
                      {selectedApp.facultyApproval?.status === 'approved' ? (
                        <CheckCircle2 size={16} className="text-green-400" />
                      ) : (
                        <AlertCircle size={16} className="text-red-400" />
                      )}
                      <span className="text-sm font-bold capitalize text-white">
                        {selectedApp.facultyApproval?.status}
                      </span>
                    </div>
                    {selectedApp.facultyApproval?.comment && (
                      <p className="text-sm text-slate-300 italic">
                        "{selectedApp.facultyApproval.comment}"
                      </p>
                    )}
                  </div>
                )}
              </div>

              {selectedApp.facultyApproval?.status === 'pending' && (
                <div className="flex gap-3 p-5 border-t border-slate-800 bg-slate-900/30 justify-end">
                  <button
                    onClick={() => handleReview('rejected')}
                    disabled={reviewMutation.isPending}
                    className="btn px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 font-semibold rounded-xl text-xs transition-all flex items-center gap-1.5"
                  >
                    {reviewMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : null}
                    Reject
                  </button>
                  <button
                    onClick={() => handleReview('approved')}
                    disabled={reviewMutation.isPending}
                    className="btn px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-green-600/20"
                  >
                    {reviewMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : null}
                    Approve
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
