import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import API from '../services/api';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NotificationDropdown({ onClose }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data } = await API.get('/notifications/mine');
      return data.data;
    },
  });

  const markRead = useMutation({
    mutationFn: (id) => API.patch(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries(['notifications']),
  });

  const markAllRead = useMutation({
    mutationFn: () => API.patch('/notifications/read-all'),
    onSuccess: () => queryClient.invalidateQueries(['notifications']),
  });

  const notifications = data || [];
  const unread = notifications.filter(n => !n.read).length;

  const handleClick = (notif) => {
    if (!notif.read) markRead.mutate(notif._id);
    if (notif.link) { navigate(notif.link); onClose(); }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className="absolute right-0 top-12 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-teal-400" />
          <span className="text-sm font-semibold text-white">Notifications</span>
          {unread > 0 && (
            <span className="bg-teal-500 text-white text-xs px-1.5 py-0.5 rounded-full">{unread}</span>
          )}
        </div>
        {unread > 0 && (
          <button onClick={() => markAllRead.mutate()} className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1">
            <CheckCheck size={14} /> All read
          </button>
        )}
      </div>

      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-sm">No notifications yet</div>
        ) : (
          notifications.map((notif) => (
            <div key={notif._id} onClick={() => handleClick(notif)}
              className={`flex gap-3 px-4 py-3 cursor-pointer hover:bg-slate-800 transition-colors border-b border-slate-800/50
              ${!notif.read ? 'bg-teal-500/5 border-l-2 border-l-teal-500' : ''}`}
            >
              <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${!notif.read ? 'bg-teal-400' : 'bg-slate-600'}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-xs leading-relaxed ${!notif.read ? 'text-slate-200' : 'text-slate-400'}`}>{notif.message}</p>
                <p className="text-xs text-slate-600 mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
              </div>
              {notif.link && <ExternalLink size={12} className="text-slate-600 flex-shrink-0 mt-1" />}
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
