import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, FileText, X, MessageSquare, CheckSquare, Square, CheckCircle2 } from 'lucide-react';
import API from '../../services/api';
import toast from 'react-hot-toast';

export default function FacultyReports() {
  const queryClient = useQueryClient();
  const [selectedReport, setSelectedReport] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [approved, setApproved] = useState(true);

  const { data: reports, isLoading } = useQuery({
    queryKey: ['faculty-reports'],
    queryFn: async () => {
      const { data } = await API.get('/faculty/reports');
      return data.data;
    },
  });

  const feedbackMutation = useMutation({
    mutationFn: async ({ id, feedback, approved }) => {
      const { data } = await API.patch(`/reports/${id}/feedback`, { feedback, approved });
      return data;
    },
    onSuccess: () => {
      toast.success('Report reviewed successfully');
      queryClient.invalidateQueries(['faculty-reports']);
      queryClient.invalidateQueries(['faculty-stats']);
      setSelectedReport(null);
      setFeedback('');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    },
  });

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!selectedReport) return;
    feedbackMutation.mutate({
      id: selectedReport._id,
      feedback,
      approved,
    });
  };

  const getStatusBadge = (isApproved) => {
    return isApproved ? (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-green-500/20 text-green-400 border-green-500/30">
        Approved
      </span>
    ) : (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
        Pending Review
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
        <h1 className="text-3xl font-black text-white">Weekly Reports</h1>
        <p className="text-slate-400 mt-1">Review weekly logs and submit feedback for your mentees.</p>
      </div>

      {!reports || reports.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center border border-slate-700/30">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mx-auto mb-4">
            <FileText size={28} />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">No Reports Submitted</h3>
          <p className="text-slate-400 max-w-sm mx-auto text-sm">
            None of your mentees have submitted weekly progress reports yet.
          </p>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden border border-slate-700/30">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/50">
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Student</th>
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Internship</th>
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Week</th>
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {reports.map((report, i) => (
                  <motion.tr
                    key={report._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="font-bold text-white">{report.student?.userId?.name}</div>
                      <div className="text-xs text-slate-400">{report.student?.userId?.email}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-300">{report.internship?.title}</div>
                      <div className="text-xs text-slate-500">{report.internship?.company?.companyName}</div>
                    </td>
                    <td className="p-4">
                      <span className="font-black text-white text-sm">Week {report.week}</span>
                    </td>
                    <td className="p-4">{getStatusBadge(report.facultyApproved)}</td>
                    <td className="p-4">
                      {!report.facultyApproved ? (
                        <button
                          onClick={() => {
                            setSelectedReport(report);
                            setFeedback(report.facultyFeedback || '');
                            setApproved(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all shadow-lg shadow-violet-600/20"
                        >
                          Review
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedReport(report);
                            setFeedback(report.facultyFeedback || '');
                            setApproved(report.facultyApproved);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                        >
                          View Review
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
        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass border border-slate-700/50 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
            >
              <form onSubmit={handleSubmitReview}>
                <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/50">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <FileText size={20} className="text-violet-400" />
                    Review Weekly Report
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedReport(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
                  <div className="grid grid-cols-2 gap-4 bg-slate-800/40 p-4 rounded-xl border border-slate-700/20">
                    <div>
                      <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Student</span>
                      <span className="text-white font-bold">{selectedReport.student?.userId?.name}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Week</span>
                      <span className="text-white font-black text-violet-400">Week {selectedReport.week}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Report Content</h4>
                    <div className="p-4 bg-slate-800/30 border border-slate-700/30 rounded-xl text-slate-300 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto">
                      {selectedReport.content}
                    </div>
                  </div>

                  {!selectedReport.facultyApproved ? (
                    <div className="space-y-4 pt-2">
                      <div>
                        <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-2">
                          Feedback Remarks
                        </label>
                        <textarea
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          rows={3}
                          required
                          placeholder="Provide feedback remarks for the student..."
                          className="w-full bg-slate-900 border border-slate-700/50 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-violet-500 resize-none transition-colors"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setApproved(!approved)}
                        className="flex items-center gap-2 text-sm text-slate-300 hover:text-white select-none transition-colors"
                      >
                        {approved ? (
                          <CheckSquare size={18} className="text-green-400" />
                        ) : (
                          <Square size={18} className="text-slate-500" />
                        )}
                        <span>Approve report submission</span>
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-800/20 border border-slate-700/30 rounded-xl space-y-3">
                      <div>
                        <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider mb-1">
                          Approval Decision
                        </span>
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 size={16} className="text-green-400" />
                          <span className="text-sm font-bold text-white">Approved</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider mb-1">
                          Faculty Feedback
                        </span>
                        <p className="text-sm text-slate-300 italic">
                          "{selectedReport.facultyFeedback}"
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {!selectedReport.facultyApproved && (
                  <div className="flex gap-3 p-5 border-t border-slate-800 bg-slate-900/30 justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedReport(null)}
                      className="btn px-4 py-2 rounded-xl text-slate-400 hover:text-white text-xs font-semibold transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={feedbackMutation.isPending}
                      className="btn px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-violet-600/20"
                    >
                      {feedbackMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : null}
                      Submit Review
                    </button>
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
