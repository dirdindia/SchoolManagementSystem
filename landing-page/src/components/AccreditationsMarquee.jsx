import React from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Award,
  Cpu,
  Globe,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { accreditationBadges } from '../data/mockData';

const iconMap = {
  ShieldCheck,
  Award,
  Cpu,
  Globe,
  Sparkles,
  CheckCircle2
};

const CAMPUS_HIGHLIGHTS = [
  'Admissions Open 2026-27 (Nursery – Grade XI)',
  '100% CBSE Pass Record for 28 Consecutive Years',
  'NITI Aayog Atal Tinkering Robotics & AI Lab',
  'Olympic 8-Lane Heated Swimming Arena',
  'GPS & RFID Live Parent Bus Tracking',
  'IIT & AIIMS Alumni Career Mentorship'
];

export const AccreditationsMarquee = () => {
  const repeatedBadges = [...accreditationBadges, ...accreditationBadges];
  const repeatedHighlights = [...CAMPUS_HIGHLIGHTS, ...CAMPUS_HIGHLIGHTS];

  return (
    <section className="relative bg-white border-y border-slate-200/90 shadow-xs overflow-hidden">
      {/* Top Continuous News / Achievement Ticker */}
      <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 text-white py-2.5 marquee-wrapper overflow-hidden border-b border-indigo-800/60">
        <div className="marquee-mask overflow-hidden">
          <div className="marquee-track-reverse flex items-center gap-8">
            {repeatedHighlights.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 text-xs font-bold whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="text-slate-100">{item}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400/70 ml-4" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Accreditations Seamless Infinite Marquee */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="shrink-0 flex items-center gap-3 pr-6 border-b md:border-b-0 md:border-r border-slate-200 pb-4 md:pb-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 flex items-center justify-center text-amber-600 shadow-xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                Accreditations &amp; Honors
              </p>
              <h4 className="text-sm font-black text-slate-900 tracking-tight whitespace-nowrap">
                National Recognitions
              </h4>
            </div>
          </div>

          <div className="flex-1 min-w-0 marquee-wrapper marquee-mask overflow-hidden">
            <div className="marquee-track flex items-stretch gap-4 py-1">
              {repeatedBadges.map((badge, idx) => {
                const IconComponent = iconMap[badge.icon] || ShieldCheck;
                return (
                  <motion.div
                    key={`${badge.id}-${idx}`}
                    whileHover={{ y: -4, scale: 1.04 }}
                    className="w-52 shrink-0 p-3.5 rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/10 transition-all flex flex-col justify-between group cursor-default"
                  >
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                        {badge.tag}
                      </span>
                      <IconComponent className="w-3.5 h-3.5 text-amber-600 group-hover:scale-125 group-hover:rotate-6 transition-transform" />
                    </div>
                    <div>
                      <h5 className="text-xs font-extrabold text-slate-900 leading-tight truncate">
                        {badge.title}
                      </h5>
                      <p className="text-[10px] text-slate-500 font-medium leading-tight truncate mt-0.5">
                        {badge.subtitle}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AccreditationsMarquee;
