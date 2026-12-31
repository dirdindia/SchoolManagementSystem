import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Users,
  Award,
  GraduationCap,
  MonitorCheck,
  Globe,
  Trophy
} from 'lucide-react';
import { schoolDetails } from '../data/mockData';

const iconMap = {
  Users,
  Award,
  GraduationCap,
  MonitorCheck,
  Globe,
  Trophy
};

function AnimatedCounter({ rawValue }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const str = String(rawValue || '');
  const match = str.match(/^([^\d]*)([\d,]+)(.*)$/);
  const prefix = match ? match[1] : '';
  const targetNum = match ? parseInt(match[2].replace(/,/g, ''), 10) : 0;
  const suffix = match ? match[3] : str;
  const hasComma = match ? match[2].includes(',') : false;

  const [displayNum, setDisplayNum] = useState(0);

  useEffect(() => {
    if (!inView || !match) return;
    let rafId;
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(Math.round(targetNum * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, targetNum]);

  if (!match) return <span ref={ref}>{rawValue}</span>;

  const formatted = hasComma ? displayNum.toLocaleString('en-IN') : String(displayNum);
  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export const SchoolStats = () => {
  return (
    <section className="relative py-20 bg-white/80 border-b border-slate-200 overflow-hidden">
      <div className="absolute inset-0 perspective-grid opacity-70 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/40 via-transparent to-slate-50/70 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-700 bg-indigo-50 px-3.5 py-1.5 rounded-full border border-indigo-200 shadow-sm">
            A Legacy of Excellence
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-slate-900 mt-3.5">
            Numbers That Define Our Institutional Benchmark
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            Every statistic represents a child empowered, an educator inspired, and a future unlocked.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {schoolDetails.stats.map((stat, idx) => {
            const IconComponent = iconMap[stat.icon] || Trophy;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08, duration: 0.5 }}
                whileHover={{ y: -8, scale: 1.04 }}
                className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl flex flex-col items-center text-center group relative overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/15 hover:border-indigo-300 transition-all"
              >
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.color} opacity-90 group-hover:h-1.5 transition-all`} />

                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} p-2.5 flex items-center justify-center text-white mb-3 shadow-md shadow-indigo-500/15 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                  <IconComponent className="w-6 h-6" />
                </div>

                <div className="font-display font-black text-2xl sm:text-3xl text-slate-900 tracking-tight mb-1 tabular-nums">
                  <AnimatedCounter rawValue={stat.value} />
                </div>

                <div className="text-xs text-slate-500 font-medium leading-tight">
                  {stat.label}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
