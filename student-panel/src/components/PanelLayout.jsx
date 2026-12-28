import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X, Search, Bell, Printer, LogOut,
  ChevronLeft, ChevronRight, Lock, Sparkles,
  LayoutDashboard, CalendarDays, IndianRupee, Megaphone,
  FileCheck2, BadgeCheck, Award, Bus, UserCheck,
  BookOpen, Video, Library, Trophy, Layers, RefreshCw, CheckCheck
} from 'lucide-react';

function formatShortTime(isoDate) {
  if (!isoDate) return 'Just now';
  const diffMin = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(isoDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

const iconMap = {
  LayoutDashboard,
  CalendarDays,
  IndianRupee,
  Megaphone,
  FileCheck2,
  BadgeCheck,
  Award,
  Bus,
  UserCheck,
  BookOpen,
  Video,
  Library,
  Trophy,
  Layers
};

export function PanelLayout({
  panelTitle,
  schoolProfile,
  userName,
  userRole,
  menuGroups,
  activeId,
  onSelect,
  notifications = [],
  unreadCount = 0,
  alertsLoading = false,
  onRefreshNotifications,
  onOpenNotification,
  onMarkAllRead,
  financialYears = [],
  selectedYearId = '',
  onYearChange,
  quickActionLabel,
  onQuickAction,
  onLogout,
  children
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [showAlerts, setShowAlerts] = useState(false);

  const allItems = menuGroups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.title })));
  const activeItem = allItems.find((it) => it.id === activeId) || allItems[0];
  const selectedYear = financialYears.find((y) => y._id === selectedYearId) || financialYears[0] || null;

  const renderSidebarBody = (isMobile = false) => {
    const expanded = sidebarOpen || isMobile;

    return (
      <div className="flex flex-col h-full bg-[#FDFCFA] border-r border-stone-200/80 select-none">
        {/* Brand Header (Matching Super Admin) */}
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
                  <span>{panelTitle}</span>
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

        {/* Module Search */}
        {expanded && (
          <div className="px-3.5 pt-3.5 pb-1 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Jump to module..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-stone-100/80 border border-stone-200/70 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
              />
            </div>
          </div>
        )}

        {/* Categorized Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
          {menuGroups.map((group) => {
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
                    const isActive = activeId === item.id;
                    const Icon = iconMap[item.icon] || Layers;

                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => {
                          onSelect(item.id);
                          if (isMobile) setMobileMenuOpen(false);
                        }}
                        title={item.label}
                        className={`relative w-full text-left px-3 py-2.5 rounded-xl text-[13px] flex items-center justify-between gap-2.5 transition-colors group cursor-pointer ${
                          isActive
                            ? 'text-white font-semibold'
                            : 'text-stone-600 font-medium hover:text-stone-950 hover:bg-stone-100/80'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId={isMobile ? 'activeStudentSidebarPillMobile' : 'activeStudentSidebarPill'}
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
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Attribution */}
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
    <div className="min-h-screen bg-[#F6F5F0] text-stone-900 font-sans flex">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 z-30 ${
          sidebarOpen ? 'w-[274px]' : 'w-20'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Slide-out Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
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

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-[#FDFCFA]/95 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-8 h-[68px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-stone-100 text-stone-700 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-display font-extrabold text-stone-900 truncate">
                {activeItem?.label || panelTitle}
              </h1>
              <p className="text-[11px] text-stone-500 truncate">{activeItem?.desc || panelTitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {financialYears.length > 0 && (
              <select
                value={selectedYearId}
                onChange={(e) => onYearChange?.(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-stone-100 border border-stone-200/80 text-xs font-bold text-stone-800 focus:outline-none"
              >
                {financialYears.map((fy) => (
                  <option key={fy._id} value={fy._id}>
                    FY {fy.label} {fy.isActive ? '(Active)' : ''} {fy.isLocked ? '🔒' : ''}
                  </option>
                ))}
              </select>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !showAlerts;
                  setShowAlerts(next);
                  if (next) onRefreshNotifications?.();
                }}
                className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200/70 text-stone-700 relative cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-orange-600 text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showAlerts && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-stone-200 shadow-xl p-3 z-50 space-y-2 whitespace-normal">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-900 pb-2 border-b border-stone-100">
                    <span>Notifications ({unreadCount} Unread)</span>
                    <div className="flex items-center gap-1">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="px-2 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3 h-3" /> Read All
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onRefreshNotifications}
                        className="p-1 rounded-lg hover:bg-stone-100 text-stone-500 cursor-pointer"
                        title="Refresh Notifications"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${alertsLoading ? 'animate-spin' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="py-5 text-center text-[11px] text-stone-500">
                      No notifications yet.
                    </div>
                  ) : (
                    <div className="max-h-72 overflow-y-auto space-y-1.5">
                      {notifications.map((item) => (
                        <button
                          type="button"
                          key={item._id}
                          onClick={() => {
                            setShowAlerts(false);
                            onOpenNotification?.(item);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border transition-colors space-y-1 cursor-pointer ${
                            item.isRead
                              ? 'bg-stone-50/70 border-stone-200/60 text-stone-500'
                              : 'bg-teal-50/60 hover:bg-teal-100/60 border-teal-200 text-stone-900'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold truncate">{item.title}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {item.type && (
                                <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">
                                  {item.type}
                                </span>
                              )}
                              {!item.isRead && (
                                <span className="w-2 h-2 rounded-full bg-orange-600 shrink-0" />
                              )}
                            </div>
                          </div>
                          <div className="text-[11px] leading-snug">{item.message}</div>
                          <div className="text-[10px] text-stone-400 text-right">
                            {formatShortTime(item.createdAt)}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {quickActionLabel && (
              <button
                type="button"
                onClick={onQuickAction}
                className="hidden md:inline-flex px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                {quickActionLabel}
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex p-2 rounded-xl bg-stone-100 hover:bg-stone-200/70 text-stone-700 cursor-pointer"
              title="Print Page"
            >
              <Printer className="w-4 h-4" />
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-stone-200">
              <div className="w-8 h-8 rounded-full bg-teal-50 border border-teal-200 text-teal-800 font-extrabold text-xs flex items-center justify-center">
                {userName?.slice(0, 2).toUpperCase()}
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-stone-900">{userName}</div>
                <div className="text-[10px] text-stone-500">{userRole}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              className="p-2 rounded-xl bg-stone-100 hover:bg-rose-50 hover:text-rose-700 text-stone-600 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {selectedYear?.isLocked && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-2 text-xs font-bold text-amber-900 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5" />
            <span>FY {selectedYear.label} is Locked (Read-Only Archive).</span>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-8 pb-8 pt-6 space-y-6">{children}</main>
      </div>
    </div>
  );
}

export function ModulePlaceholderCard({ item }) {
  return (
    <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xs max-w-2xl space-y-3">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
        <Sparkles className="w-3.5 h-3.5" /> Upcoming Module
      </div>
      <h2 className="text-lg font-display font-extrabold text-stone-900">{item?.label}</h2>
      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{item?.desc}</p>
      <p className="text-xs text-stone-400">
        This section shows zero dummy data and will automatically display live records once the corresponding school department module (Teacher / Exam / Library / Canteen) is activated.
      </p>
    </div>
  );
}
