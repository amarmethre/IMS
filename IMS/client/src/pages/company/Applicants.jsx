import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { Users, FileText, CheckCircle2, XCircle, Clock, Loader2, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

const statusColor = {
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  shortlisted: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  accepted: 'bg-green-500/20 text-green-400 border-green-500/30',
  rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
};

function ApplicantRow({ app, onUpdateStatus }) {
  const [expanded, setExpanded] = useState(false);
  const [feedback, setFeedback] = useState('');

  return (
    <div className="border border-slate-700 rounded-xl overflow-hidden mb-2">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-800/40 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
            {app.student?.userId?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="font-semibold text-white text-sm">{app.student?.userId?.name}</p>
            <p className="text-slate-400 text-xs">{app.student?.userId?.email} · Dept: {app.student?.department} · CGPA: {app.student?.cgpa}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${statusColor[app.status]}`}>{app.status}</span>
          {expanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="border-t border-slate-700 px-4 pb-4 pt-3 bg-slate-800/30 overflow-hidden"
          >
            {/* Faculty approval badge */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs text-slate-400">Faculty Approval:</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                app.facultyApproval?.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                app.facultyApproval?.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                'bg-yellow-500/20 text-yellow-400'
              }`}>
                {app.facultyApproval?.status || 'pending'}
              </span>
              {app.facultyApproval?.comment && (
                <span className="text-xs text-slate-500">"{app.facultyApproval.comment}"</span>
              )}
            </div>

            {/* Cover letter */}
            <div className="mb-3">
              <p className="text-xs font-medium text-slate-400 mb-1 flex items-center gap-1"><FileText size={12} /> Cover Letter</p>
              <p className="text-sm text-slate-300 bg-slate-800 rounded-lg p-3 leading-relaxed">{app.coverLetter}</p>
            </div>

            {/* Resume link */}
            {app.resumeUrl && app.resumeUrl !== 'N/A' && (
              <a href={app.resumeUrl} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 mb-3 transition-colors"
              >
                <ExternalLink size={12} /> View Resume
              </a>
            )}

            {/* Applied date */}
            <p className="text-xs text-slate-500 mb-3">Applied: {new Date(app.createdAt).toLocaleDateString()}</p>

            {/* Feedback input */}
            <div className="mb-3">
              <input
                value={feedback}
                onChange={e => setFeedback(e.target.value)}
                placeholder="Optional feedback for the applicant..."
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 text-sm focus:outline-none focus:border-orange-500 transition-all"
              />
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 flex-wrap">
              {app.status !== 'shortlisted' && (
                <button onClick={() => onUpdateStatus(app._id, 'shortlisted', feedback)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded-lg text-xs font-medium transition-all"
                >
                  <Clock size={13} /> Shortlist
                </button>
              )}
              {app.status !== 'accepted' && (
                <button onClick={() => onUpdateStatus(app._id, 'accepted', feedback)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg text-xs font-medium transition-all"
                >
                  <CheckCircle2 size={13} /> Accept
                </button>
              )}
              {app.status !== 'rejected' && (
                <button onClick={() => onUpdateStatus(app._id, 'rejected', feedback)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-medium transition-all"
                >
                  <XCircle size={13} /> Reject
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CompanyApplicants() {
  const queryClient = useQueryClient();

  const { data: internships, isLoading: loadingInternships } = useQuery({
    queryKey: ['company-internships-list'],
    queryFn: async () => {
      const { data } = await API.get('/internships?limit=100');
      return data.data;
    },
  });

  const [selectedInternship, setSelectedInternship] = useState(null);

  const { data: applications, isLoading: loadingApps } = useQuery({
    queryKey: ['internship-applications', selectedInternship],
    queryFn: async () => {
      if (!selectedInternship) return [];
      const { data } = await API.get(`/applications/internship/${selectedInternship}`);
      return data.data;
    },
    enabled: !!selectedInternship,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status, comment }) => API.patch(`/applications/${id}/status`, { status, comment }),
    onSuccess: () => {
      toast.success('Application status updated!');
      queryClient.invalidateQueries(['internship-applications', selectedInternship]);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const handleUpdateStatus = (appId, status, comment) => {
    updateStatus.mutate({ id: appId, status, comment });
  };

  if (loadingInternships) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange-400" size={32} /></div>;

  const pending = applications?.filter(a => a.status === 'pending').length || 0;
  const shortlisted = applications?.filter(a => a.status === 'shortlisted').length || 0;
  const accepted = applications?.filter(a => a.status === 'accepted').length || 0;

  return (
    <div>
      <h1 className="text-3xl font-black text-white mb-2">Applicants</h1>
      <p className="text-slate-400 mb-6">Review and manage applicants for your internships</p>

      {/* Internship selector */}
      <div className="glass rounded-xl p-4 mb-6">
        <label className="block text-sm font-medium text-slate-300 mb-2">Select Internship</label>
        <select
          value={selectedInternship || ''}
          onChange={e => setSelectedInternship(e.target.value || null)}
          className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-orange-500 transition-all"
        >
          <option value="">-- Choose an internship --</option>
          {internships?.map(i => (
            <option key={i._id} value={i._id}>
              {i.title} ({i.applicants?.length || 0} applicants)
            </option>
          ))}
        </select>
      </div>

      {selectedInternship && (
        <>
          {/* Summary stats */}
          {applications && applications.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { label: 'Pending', value: pending, color: 'text-yellow-400 bg-yellow-500/10' },
                { label: 'Shortlisted', value: shortlisted, color: 'text-indigo-400 bg-indigo-500/10' },
                { label: 'Accepted', value: accepted, color: 'text-green-400 bg-green-500/10' },
              ].map(s => (
                <div key={s.label} className={`rounded-xl p-3 text-center ${s.color}`}>
                  <div className="text-2xl font-black">{s.value}</div>
                  <div className="text-xs font-medium opacity-80">{s.label}</div>
                </div>
              ))}
            </div>
          )}

          {loadingApps ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-orange-400" size={28} /></div>
          ) : !applications || applications.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center text-slate-500">
              <Users size={40} className="mx-auto mb-3 opacity-40" />
              <p className="font-medium">No applicants yet for this internship</p>
            </div>
          ) : (
            <div>
              <p className="text-slate-400 text-sm mb-3">{applications.length} total applicants</p>
              {applications.map(app => (
                <ApplicantRow key={app._id} app={app} onUpdateStatus={handleUpdateStatus} />
              ))}
            </div>
          )}
        </>
      )}

      {!selectedInternship && (
        <div className="glass rounded-2xl p-16 text-center text-slate-500">
          <Users size={48} className="mx-auto mb-4 opacity-40" />
          <p className="font-medium">Select an internship above to view applicants</p>
        </div>
      )}
    </div>
  );
}
