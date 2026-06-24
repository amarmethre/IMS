import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Building2, BookOpen, Shield, ArrowRight, CheckCircle2, Briefcase } from 'lucide-react';

const features = [
  { icon: GraduationCap, title: 'Students', desc: 'Browse internships, apply, track progress & get certified', color: 'text-teal-400' },
  { icon: Building2, title: 'Companies', desc: 'Post internships, review applicants & issue certificates', color: 'text-orange-400' },
  { icon: BookOpen, title: 'Faculty', desc: 'Mentor students, approve applications & review reports', color: 'text-violet-400' },
  { icon: Shield, title: 'Admins', desc: 'Oversee the platform, verify companies & view analytics', color: 'text-yellow-400' },
];

const stats = [
  { value: '500+', label: 'Internships Posted' },
  { value: '2,000+', label: 'Students Placed' },
  { value: '150+', label: 'Partner Companies' },
  { value: '98%', label: 'Satisfaction Rate' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-indigo-500 flex items-center justify-center">
              <span className="font-black text-sm">I</span>
            </div>
            <span className="font-bold text-lg">IMS</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/internships" className="text-slate-400 hover:text-white text-sm transition-colors">Browse</Link>
            <Link to="/login" className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors">Login</Link>
            <Link to="/register">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-gradient-to-r from-teal-500 to-indigo-600 rounded-lg text-sm font-semibold hover:shadow-lg hover:shadow-teal-500/25 transition-all"
              >
                Get Started
              </motion.button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-teal-500/5 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-3xl" />
        </div>
        <div className="max-w-5xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 text-sm mb-6">
              <Briefcase size={14} /> Internship Management Platform
            </div>
            <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6">
              Connect Students to
              <span className="gradient-text block">Real Opportunities</span>
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              IMS bridges students, faculty, and companies on one seamless platform — from application to certification.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link to="/register">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-teal-500 to-indigo-600 rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-teal-500/30 transition-all"
                >
                  Get Started <ArrowRight size={20} />
                </motion.button>
              </Link>
              <Link to="/internships">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-slate-800 border border-slate-700 rounded-xl font-semibold text-lg hover:border-slate-600 transition-all"
                >
                  Browse Internships
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 border-y border-slate-800 bg-slate-900/50">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="text-center">
              <div className="text-4xl font-black gradient-text">{s.value}</div>
              <div className="text-slate-400 text-sm mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Built for Everyone</h2>
            <p className="text-slate-400 text-lg">One platform, four roles, infinite possibilities</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                whileHover={{ y: -4 }}
                className="glass p-6 rounded-2xl hover:border-slate-600 transition-all"
              >
                <f.icon size={32} className={`${f.color} mb-4`} />
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center glass rounded-3xl p-12">
          <h2 className="text-4xl font-black mb-4">Ready to get started?</h2>
          <p className="text-slate-400 mb-8">Join thousands of students and companies already on IMS.</p>
          <Link to="/register">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="px-10 py-4 bg-gradient-to-r from-teal-500 to-indigo-600 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-teal-500/30 transition-all"
            >
              Create Free Account
            </motion.button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-4 text-center text-slate-500 text-sm">
        © 2026 Internship Management System. All rights reserved.
      </footer>
    </div>
  );
}
