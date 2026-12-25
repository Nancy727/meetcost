import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import BrightCoin3D from '../components/BrightCoin3D.jsx';

// A quiet, airy landing page: the coin, one line, one button.
export default function HomePage() {
  return (
    <section className="home-hero" aria-labelledby="home-heading">
      <title>MeetCost · Know what meetings cost</title>

      <motion.div
        className="home-coin"
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 20 }}
      >
        <BrightCoin3D size={340} />
      </motion.div>

      <motion.div
        className="home-copy"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.45, ease: 'easeOut' }}
      >
        <p className="eyebrow">
          <Sparkles size={13} aria-hidden="true" />
          MeetCost
        </p>
        <h1 id="home-heading">Know what every meeting really costs.</h1>
        <p className="home-sub">Live cost, gentle nudges, zero surprises.</p>
        <Link to="/dashboard" className="button button-primary home-cta">
          Open dashboard
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </motion.div>
    </section>
  );
}
