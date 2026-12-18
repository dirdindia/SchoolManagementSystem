import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Menu, 
  X, 
  ArrowRight, 
  PhoneCall, 
  ShieldCheck,
  ChevronDown,
  Building2,
  BookOpen,
  Compass,
  ClipboardCheck,
  IndianRupee,
  Briefcase
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SchoolLogo } from './SchoolLogo';

const NAV_ITEMS = [
  { name: 'Home', path: '/' },
  {
    name: 'School',
    children: [
      {
        name: 'About Us',
        path: '/about',
        desc: 'Vision, leadership & legacy',
        icon: Building2
      },
      {
        name: 'Academics',
        path: '/academics',
        desc: 'CBSE curriculum & study wings',
        icon: BookOpen
      },
      {
        name: 'Campus Tour',
        path: '/campus-tour',
        desc: '3D tour, smart labs & sports',
        icon: Compass
      }
    ]
  },
  {
    name: 'Admissions',
    children: [
      {
        name: 'Admission Process',
        path: '/admissions',
        desc: 'Eligibility, dates & guidelines',
        icon: ClipboardCheck
      },
      {
        name: 'Fee Structure',
        path: '/fees',
        desc: 'Class-wise fees & estimator',
        icon: IndianRupee
      }
    ]
  },
  { name: 'Notices', path: '/notices' },
  {
    name: 'Connect',
    children: [
      {
        name: 'Careers',
        path: '/careers',
        desc: 'Teaching & campus openings',
        icon: Briefcase
      },
      {
        name: 'Contact Us',
        path: '/contact',
        desc: 'Directions, helpline & map',
        icon: PhoneCall
      }
    ]
  }
];

export const Navbar = () => {
  const { setIsAdmissionModalOpen, schoolInfo } = useSchool();
  const location = useLocation();
  const navRef = useRef(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileExpanded, setMobileExpanded] = useState({});

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change & auto-expand matching mobile group
  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    const activeGroup = NAV_ITEMS.find((item) =>
      item.children?.some((child) => child.path === location.pathname)
    );
    if (activeGroup) {
      setMobileExpanded((prev) => ({ ...prev, [activeGroup.name]: true }));
    }
  }, [location.pathname]);

  // Close desktop dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isGroupActive = (item) =>
    Boolean(item.children?.some((child) => child.path === location.pathname));

  const toggleMobileGroup = (name) => {
    setMobileExpanded((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-slate-100/90 border-b border-slate-200 text-xs py-2 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 relative z-30 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-300 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping"></span>
              ADMISSIONS 2026-27 OPEN
            </span>
            <span className="text-slate-600 font-medium truncate">
              Registrations active for Nursery to Grade XI • CBSE Board • Merit Scholarships Available
            </span>
          </div>
          <div className="flex items-center gap-5 text-slate-600 shrink-0 pr-2 sm:pr-4">
            <a href={`tel:${schoolInfo.contact.admissionHelpline}`} className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors">
              <PhoneCall className="w-3.5 h-3.5 text-amber-600" />
              <span>Helpline: <strong className="text-slate-900">{schoolInfo.contact.admissionHelpline}</strong></span>
            </a>
            <span className="text-slate-300">|</span>
            <div className="flex items-center gap-1 text-slate-600 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>{schoolInfo.board} Affiliation No: {schoolInfo.affiliationNo}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Full-Width Navbar */}
      <nav
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-xl border-b border-slate-200/90 shadow-md py-2.5'
            : 'bg-white/90 backdrop-blur-md border-b border-slate-200/70 py-3'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 lg:gap-4 xl:gap-6">
            
            {/* Indian School Brand / Crest with 2-line centered School name */}
            <Link 
              to="/" 
              className="flex items-center gap-2.5 sm:gap-3 group shrink-0"
            >
              {schoolInfo.logoUrl && schoolInfo.logoUrl.startsWith('data:') ? (
                <img src={schoolInfo.logoUrl} alt={schoolInfo.name} className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-contain border border-slate-200 bg-white p-0.5" />
              ) : (
                <SchoolLogo className="w-11 h-11 sm:w-12 sm:h-12" />
              )}

              {/* School Name Text */}
              <div className="flex flex-col min-w-0 items-start">
                <span className="font-display font-black text-sm sm:text-base lg:text-[15px] xl:text-lg tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight block whitespace-nowrap">
                  {schoolInfo.name}
                </span>
                <span className="font-display font-bold text-[10px] sm:text-[11px] tracking-widest text-indigo-700 transition-colors leading-tight block uppercase mt-0.5">
                  {schoolInfo.shortName || schoolInfo.city} • {schoolInfo.board}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links Container — Full Pill Border (rounded-full) */}
            <div
              ref={navRef}
              className="hidden lg:flex items-center gap-1 xl:gap-1.5 px-2 py-1.5 rounded-full border border-slate-300/90 bg-slate-50/95 shadow-sm shrink"
            >
              {NAV_ITEMS.map((item) => {
                if (!item.children) {
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      className={({ isActive }) =>
                        `text-[13px] xl:text-sm font-bold transition-all relative py-1.5 px-3.5 xl:px-4 rounded-full whitespace-nowrap ${
                          isActive
                            ? 'bg-white text-indigo-700 font-extrabold shadow-sm border border-indigo-200/80'
                            : 'text-slate-600 hover:text-slate-950 hover:bg-white/70 border border-transparent'
                        }`
                      }
                    >
                      <span>{item.name}</span>
                    </NavLink>
                  );
                }

                const activeGroup = isGroupActive(item);
                const isOpen = openDropdown === item.name;

                return (
                  <div
                    key={item.name}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.name)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(isOpen ? null : item.name)}
                      aria-expanded={isOpen}
                      className={`text-[13px] xl:text-sm font-bold transition-all relative py-1.5 px-3.5 xl:px-4 rounded-full whitespace-nowrap inline-flex items-center gap-1 cursor-pointer ${
                        activeGroup
                          ? 'bg-white text-indigo-700 font-extrabold shadow-sm border border-indigo-200/80'
                          : isOpen
                          ? 'bg-white text-indigo-600 border border-slate-200 shadow-sm'
                          : 'text-slate-600 hover:text-slate-950 hover:bg-white/70 border border-transparent'
                      }`}
                    >
                      <span>{item.name}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-indigo-600' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.98 }}
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className="absolute left-0 top-full pt-3 z-50 w-72"
                        >
                          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl shadow-slate-900/15 p-2 flex flex-col gap-1">
                            {item.children.map((sub) => {
                              const SubIcon = sub.icon;
                              return (
                                <NavLink
                                  key={sub.path}
                                  to={sub.path}
                                  onClick={() => setOpenDropdown(null)}
                                  className={({ isActive }) =>
                                    `group flex items-start gap-3 p-2.5 rounded-xl transition-all ${
                                      isActive
                                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                        : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                                    }`
                                  }
                                >
                                  {({ isActive }) => (
                                    <>
                                      <div
                                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                          isActive
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'bg-slate-100 text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-700'
                                        }`}
                                      >
                                        <SubIcon className="w-4 h-4" />
                                      </div>
                                      <div className="flex flex-col min-w-0">
                                        <span className="text-xs font-extrabold leading-tight">
                                          {sub.name}
                                        </span>
                                        <span className="text-[11px] font-medium text-slate-500 leading-snug mt-0.5">
                                          {sub.desc}
                                        </span>
                                      </div>
                                    </>
                                  )}
                                </NavLink>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Clean Action Button */}
            <div className="hidden sm:flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => setIsAdmissionModalOpen(true)}
                className="relative group overflow-hidden px-4 xl:px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-indigo-600 via-indigo-700 to-amber-600 shadow-md shadow-indigo-600/25 hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Apply for Admission</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Mobile Hamburger Button */}
            <div className="lg:hidden flex items-center gap-2 shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-950 cursor-pointer"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Flyout Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-slate-200 px-6 py-6 shadow-xl overflow-hidden"
            >
              <div className="flex flex-col gap-2">
                {NAV_ITEMS.map((item) => {
                  if (!item.children) {
                    return (
                      <NavLink
                        key={item.name}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `text-sm font-bold py-2.5 px-3 rounded-xl transition-colors ${
                            isActive
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`
                        }
                      >
                        {item.name}
                      </NavLink>
                    );
                  }

                  const isExpanded = Boolean(mobileExpanded[item.name]);
                  const activeGroup = isGroupActive(item);

                  return (
                    <div key={item.name} className="rounded-xl border border-slate-100 bg-slate-50/60 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => toggleMobileGroup(item.name)}
                        className={`w-full flex items-center justify-between text-sm font-bold py-2.5 px-3 transition-colors cursor-pointer ${
                          activeGroup ? 'text-indigo-700' : 'text-slate-800'
                        }`}
                      >
                        <span>{item.name}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-indigo-600' : 'text-slate-400'
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.18 }}
                            className="overflow-hidden"
                          >
                            <div className="px-2 pb-2 flex flex-col gap-1">
                              {item.children.map((sub) => {
                                const SubIcon = sub.icon;
                                return (
                                  <NavLink
                                    key={sub.path}
                                    to={sub.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={({ isActive }) =>
                                      `flex items-center gap-2.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-colors ${
                                        isActive
                                          ? 'bg-indigo-600 text-white'
                                          : 'text-slate-700 hover:bg-white'
                                      }`
                                    }
                                  >
                                    <SubIcon className="w-3.5 h-3.5 shrink-0" />
                                    <span>{sub.name}</span>
                                  </NavLink>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
                
                <div className="pt-4 border-t border-slate-200 flex flex-col gap-3">
                  <a
                    href={`tel:${schoolInfo.contact.admissionHelpline}`}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold"
                  >
                    <PhoneCall className="w-4 h-4 text-indigo-600" />
                    <span>Helpline: {schoolInfo.contact.admissionHelpline}</span>
                  </a>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsAdmissionModalOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold text-xs shadow-md cursor-pointer"
                  >
                    <span>Apply for Admission 2026-27</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
};

export default Navbar;
