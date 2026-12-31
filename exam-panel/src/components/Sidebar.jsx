import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Search, ChevronLeft, ChevronRight, Layers,
  LayoutDashboard, Settings2, CalendarDays, Ticket,
  ClipboardCheck, SlidersHorizontal, Award, FileSpreadsheet,
  Grid3X3, UserCheck, FileLock2, RotateCcw, Sparkles, Landmark, BarChart3
} from 'lucide-react';
import { examMenuGroups } from '../menuConfig';
import { useExamPortal } from '../context/ExamPortalContext';

const iconMap = {
  LayoutDashboard,
  Settings2,
  CalendarDays,
  Ticket,
  ClipboardCheck,
  SlidersHorizontal,
  Award,
  FileSpreadsheet,
  Grid3X3,
  UserCheck,
  FileLock2,
  RotateCcw,
  Sparkles,
  Landmark,
  BarChart3
};

export function Sidebar({ mobileMenuOpen, setMobileMenuOpen }) {
  const { schoolProfile } = useExamPortal();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuSearch, setMenuSearch] = useState('');

  const renderSidebarBody = (isMobile = false) => {
    const expanded = sidebarOpen || isMobile;

    return (
      <div className="flex flex-col h-full bg-[#FDFCFA] border-r border-stone-200/80 select-none">
        <div className="h-[68px] px-4 border-b border-stone-200/60 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-700 via-teal-800 to-emerald-950 border border-teal-900/20 flex items-center justify-center p-1.5 shrink-0 shadow-sm overflow-hidden">
              <img
                src={schoolProfile?.logoUrl || '/school-logo.svg'}
                alt="School Logo"
                className="w-full h-full object-contain brightness-110"
              />
            </div>
            {expanded && (
              <div className="min-w-0">
                <div className="font-display font-extrabold text-[15px] tracking-tight text-stone-900 truncate">
                  {schoolProfile?.shortName || schoolProfile?.name || 'Gurukul ERP'}
                </div>
                <div className="text-[11px] font-medium text-stone-500 truncate flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500 inline-block animate-pulse" />
                  <span>Exam Controller Desk</span>
                </div>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 rounded-xl text-stone-400 hover:bg-stone-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-stone-100 hidden lg:flex transition-colors cursor-pointer"
              title={sidebarOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
            >
              {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          )}
        </div>

        {expanded && (
          <div className="px-3.5 pt-3.5 pb-1 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Jump to exam module..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-stone-100/80 border border-stone-200/70 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
              />
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
          {examMenuGroups.map((group) => {
            const matching = group.items.filter(
              (it) =>
                it.label.toLowerCase().includes(menuSearch.toLowerCase()) ||
                (it.desc && it.desc.toLowerCase().includes(menuSearch.toLowerCase())) ||
                group.title.toLowerCase().includes(menuSearch.toLowerCase())
            );
            if (matching.length === 0) return null;

            return (
              <div key={group.title}>
                {expanded && (
                  <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.09em] text-stone-400">
                    {group.title}
                  </div>
                )}

                <div className="space-y-1">
                  {matching.map((item) => {
                    const Icon = iconMap[item.icon] || Layers;

                    return (
                      <NavLink
                        key={item.id}
                        to={item.path}
                        end={item.path === '/'}
                        onClick={() => {
                          if (isMobile) setMobileMenuOpen(false);
                        }}
                        title={item.label}
                        className={({ isActive }) =>
                          `relative w-full text-left px-3 py-2.5 rounded-xl text-[13px] flex items-center justify-between gap-2.5 transition-colors group ${
                            isActive
                              ? 'text-white font-semibold'
                              : 'text-stone-600 font-medium hover:text-stone-950 hover:bg-stone-100/80'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <motion.div
                                layoutId={isMobile ? 'activeExamSidebarPillMobile' : 'activeExamSidebarPill'}
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0F2A26] to-[#163B36] shadow-md shadow-teal-950/15 -z-0"
                              />
                            )}

                            <div className="relative z-10 flex items-center gap-3 min-w-0">
                              <Icon
                                className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                                  isActive ? 'text-teal-300' : 'text-stone-400 group-hover:text-teal-700'
                                }`}
                              />
                              {expanded && <span className="truncate">{item.label}</span>}
                            </div>

                            {expanded && item.phase !== 'MVP' && (
                              <span
                                className={`relative z-10 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                  isActive ? 'bg-white/15 text-teal-200' : 'bg-stone-200/70 text-stone-500'
                                }`}
                              >
                                {item.phase}
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {expanded && (
          <div className="p-3.5 border-t border-stone-200/70 bg-stone-50/70 shrink-0">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-stone-500">
                {schoolProfile?.board || 'CBSE'} {schoolProfile?.affiliationNo || '2130849'}
              </span>
              <span className="font-bold text-teal-700">Powered by DIRD</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <aside
        className={`no-print hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 z-30 ${
          sidebarOpen ? 'w-[274px]' : 'w-20'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-stone-950/35 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative w-[274px] max-w-[85vw] h-full z-10 shadow-2xl"
            >
              {renderSidebarBody(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
