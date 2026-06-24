import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Loader2, Mail, Award, BookOpen, GraduationCap, ArrowRight, User } from 'lucide-react';
import API from '../../services/api';
import { Link } from 'react-router-dom';

export default function FacultyMentees() {
  const { data: mentees, isLoading } = useQuery({
    queryKey: ['faculty-mentees'],
    queryFn: async () => {
      const { data } = await API.get('/faculty/mentees');
      return data.data;
    },
  });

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
        <h1 className="text-3xl font-black text-white">My Mentees</h1>
        <p className="text-slate-400 mt-1">Assigned students under your mentorship.</p>
      </div>

      {!mentees || mentees.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center border border-slate-700/30">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mx-auto mb-4">
            <User size={28} />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">No Mentees Assigned</h3>
          <p className="text-slate-400 max-w-sm mx-auto text-sm">
            There are currently no students assigned to you in the system.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mentees.map((mentee, i) => (
            <motion.div
              key={mentee._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6 border border-slate-700/30 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-600/20 flex items-center justify-center text-violet-400 text-lg font-bold">
                    {mentee.userId?.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white leading-tight">
                      {mentee.userId?.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-slate-400 text-sm mt-0.5">
                      <Mail size={13} />
                      <span>{mentee.userId?.email}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4 bg-slate-800/40 rounded-xl p-3 text-center border border-slate-700/20">
                  <div>
                    <div className="flex justify-center text-teal-400 mb-1">
                      <GraduationCap size={16} />
                    </div>
                    <div className="text-xs text-slate-400">CGPA</div>
                    <div className="text-sm font-black text-white mt-0.5">{mentee.cgpa}</div>
                  </div>
                  <div>
                    <div className="flex justify-center text-violet-400 mb-1">
                      <BookOpen size={16} />
                    </div>
                    <div className="text-xs text-slate-400">Sem / RegNo</div>
                    <div className="text-sm font-black text-white mt-0.5">
                      S{mentee.semester} / {mentee.regNo}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-center text-orange-400 mb-1">
                      <Award size={16} />
                    </div>
                    <div className="text-xs text-slate-400">Dept</div>
                    <div className="text-sm font-black text-white mt-0.5">{mentee.department}</div>
                  </div>
                </div>

                {mentee.skills && mentee.skills.length > 0 && (
                  <div className="mb-6">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-2 font-semibold">
                      Skills
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {mentee.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-2 py-0.5 rounded-lg text-xs bg-slate-800 text-slate-300 border border-slate-700/50"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 border-t border-slate-800 pt-4 mt-auto">
                <Link
                  to="/faculty/applications"
                  className="flex-1 flex items-center justify-center gap-1.5 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Applications
                  <ArrowRight size={13} />
                </Link>
                <Link
                  to="/faculty/reports"
                  className="flex-1 flex items-center justify-center gap-1.5 p-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors"
                >
                  Weekly Reports
                  <ArrowRight size={13} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
