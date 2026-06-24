import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, BookOpen, Building2, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';

const roles = [
  { id: 'student', label: 'Student', icon: GraduationCap, desc: 'Browse & apply for internships', color: 'teal' },
  { id: 'faculty', label: 'Faculty', icon: BookOpen, desc: 'Mentor students & approve applications', color: 'violet' },
  { id: 'company', label: 'Company', icon: Building2, desc: 'Post internships & manage applicants', color: 'orange' },
];

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      const data = await registerUser({ ...values, role: selectedRole });
      toast.success('Account created successfully!');
      navigate(`/${data.role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const colorMap = { teal: 'border-teal-500 bg-teal-500/20 text-teal-400', violet: 'border-violet-500 bg-violet-500/20 text-violet-400', orange: 'border-orange-500 bg-orange-500/20 text-orange-400' };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-400 to-indigo-500 mb-4">
            <span className="text-2xl font-black text-white">I</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <div className="flex items-center justify-center gap-2 mt-3">
            {[1, 2].map(s => (
              <div key={s} className={`h-1.5 rounded-full transition-all duration-300 ${s === step ? 'w-8 bg-teal-400' : s < step ? 'w-4 bg-teal-600' : 'w-4 bg-slate-700'}`} />
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-lg font-semibold text-white mb-1">Choose your role</h2>
                <p className="text-slate-400 text-sm mb-5">Select how you'll be using IMS</p>
                <div className="space-y-3">
                  {roles.map(({ id, label, icon: Icon, desc, color }) => (
                    <button key={id} onClick={() => setSelectedRole(id)}
                      className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl border transition-all ${selectedRole === id ? colorMap[color] + ' border-2' : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'}`}
                    >
                      <Icon size={22} className="flex-shrink-0" />
                      <div className="text-left">
                        <div className={`font-semibold text-sm ${selectedRole === id ? '' : 'text-slate-300'}`}>{label}</div>
                        <div className={`text-xs ${selectedRole === id ? 'opacity-80' : 'text-slate-500'}`}>{desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
                <motion.button onClick={() => selectedRole && setStep(2)} disabled={!selectedRole}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="w-full mt-6 py-3 bg-gradient-to-r from-teal-500 to-indigo-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:shadow-lg hover:shadow-teal-500/25"
                >
                  Continue <ChevronRight size={18} />
                </motion.button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <button onClick={() => setStep(1)} className="flex items-center gap-1 text-slate-400 hover:text-white text-sm mb-4 transition-colors">
                  <ChevronLeft size={16} /> Back
                </button>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
                      <input {...register('name', { required: true })} placeholder="John Doe"
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
                      <input {...register('email', { required: true })} type="email" placeholder="you@example.com"
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                      <input {...register('password', { required: true, minLength: 6 })} type="password" placeholder="Min 6 characters"
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all" />
                    </div>

                    {selectedRole === 'student' && (
                      <>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Reg. No.</label>
                            <input {...register('regNo', { required: true })} placeholder="RA2011..."
                              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm transition-all" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">CGPA</label>
                            <input {...register('cgpa', { required: true })} type="number" step="0.01" placeholder="8.5"
                              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm transition-all" />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Department</label>
                            <input {...register('department', { required: true })} placeholder="CSE"
                              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm transition-all" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Semester</label>
                            <input {...register('semester', { required: true })} type="number" placeholder="5"
                              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm transition-all" />
                          </div>
                        </div>
                      </>
                    )}
                    {selectedRole === 'faculty' && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-1.5">Department</label>
                          <input {...register('department', { required: true })} placeholder="CSE"
                            className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm transition-all" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-1.5">Designation</label>
                          <input {...register('designation', { required: true })} placeholder="Professor"
                            className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm transition-all" />
                        </div>
                      </div>
                    )}
                    {selectedRole === 'company' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-1.5">Company Name</label>
                          <input {...register('companyName', { required: true })} placeholder="Acme Corp"
                            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Industry</label>
                            <input {...register('industry', { required: true })} placeholder="Software"
                              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm transition-all" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Location</label>
                            <input {...register('location', { required: true })} placeholder="Chennai"
                              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm transition-all" />
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <motion.button type="submit" disabled={loading}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="w-full py-3 bg-gradient-to-r from-teal-500 to-indigo-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 hover:shadow-lg hover:shadow-teal-500/25 transition-all"
                  >
                    {loading ? <><Loader2 size={18} className="animate-spin" /> Creating account...</> : 'Create Account'}
                  </motion.button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-center text-slate-400 text-sm mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-teal-400 hover:text-teal-300 font-medium transition-colors">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
