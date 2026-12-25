import { motion } from 'framer-motion';
import { Coffee, Sparkles } from 'lucide-react';

// A small, cosy placeholder for a list with nothing in it.
export default function EmptyState({ icon: Icon = Coffee, title, text, action }) {
  return (
    <motion.div
      className="card empty-state"
      role="status"
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
    >
      <div className="empty-art" aria-hidden="true">
        <span className="empty-blob" />
        <Icon size={34} strokeWidth={1.6} />
        <Sparkles className="empty-spark empty-spark-1" size={16} />
        <Sparkles className="empty-spark empty-spark-2" size={12} />
      </div>
      <p className="empty-title">{title}</p>
      <p className="empty-text">{text}</p>
      {action}
    </motion.div>
  );
}
