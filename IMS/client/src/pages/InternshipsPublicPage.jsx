import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import API from "../services/api";
import { Search, MapPin, Clock, DollarSign, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

export default function InternshipsPublicPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['public-internships', search],
    queryFn: async () => { const { data } = await API.get(`/internships?search=${search}`); return data.data; },
  });

  return (
    <div className="min-h-screen bg-slate-950">
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-indigo-500 flex items-center justify-center"><span className="font-black text-sm">I</span></div>
            <span className="font-bold text-lg text-white">IMS</span>
          </Link>
          <Link to="/login" className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors border border-slate-700 rounded-lg">Sign In</Link>
        </div>
      </nav>

      <div className="pt-24 px-4 pb-12 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-white mb-3">Browse Internships</h1>
          <p className="text-slate-400">Explore open positions across top companies</p>
        </div>

        <div className="relative mb-8 max-w-xl mx-auto">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search internships..."
            className="w-full pl-11 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all"
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-teal-400" size={32} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {data?.map((intern, i) => (
              <motion.div key={intern._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl p-5 hover:border-teal-500/40 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-white">{intern.title}</h3>
                    <p className="text-slate-400 text-sm">{intern.company?.companyName}</p>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">open</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {intern.skills?.slice(0, 3).map(s => <span key={s} className="text-xs px-2 py-1 rounded-md bg-teal-500/10 text-teal-400 border border-teal-500/20">{s}</span>)}
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-400 mb-4">
                  {intern.stipend && <span className="flex items-center gap-1"><DollarSign size={12} />₹{intern.stipend}/mo</span>}
                  <span className="flex items-center gap-1"><Clock size={12} />{intern.duration}</span>
                  <span className="flex items-center gap-1"><MapPin size={12} />{intern.company?.location}</span>
                </div>
                <Link to="/register">
                  <button className="w-full py-2 bg-teal-500/20 hover:bg-teal-500/30 text-teal-400 rounded-lg text-sm font-medium transition-all">
                    Sign in to Apply
                  </button>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
