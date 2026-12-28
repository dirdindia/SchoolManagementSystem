import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, Plus, Printer, Download, History, LogOut, RefreshCw, CheckCheck, CalendarDays, Lock } from 'lucide-react';
import { adminMenuGroups } from '../menuConfig';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from '../services/notificationsApi';

function formatShortTime(isoDate) {
  if (!isoDate) return 'Just now';
  const diffMin = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(isoDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export function Header({ onOpenMobileMenu, authUser, onLogout }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { showAlert, confirmAction } = useAlertConfirm();
  const { financialYears, selectedYear, selectedYearId, setSelectedYearId } = useFinancialYear();
  const [globalQuery, setGlobalQuery] = useState('');
  const [showAlerts, setShowAlerts] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const knownIdsRef = useRef(new Set());
  const firstLoadRef = useRef(true);

  const loadNotifications = async () => {
    if (!authUser) return;
    setAlertsLoading(true);
    try {
      const res = await fetchNotifications();
      const rows = res.data || [];
      setNotifications(rows);
      setUnreadCount(res.unreadCount || 0);

      if (!firstLoadRef.current) {
        const newestUnread = rows.find((item) => !item.isRead && !knownIdsRef.current.has(item._id));
        if (newestUnread) {
          showAlert({
            title: newestUnread.title,
            message: newestUnread.message,
            type: 'info'
          });
        }
      }

      knownIdsRef.current = new Set(rows.map((r) => r._id));
      firstLoadRef.current = false;
    } catch {
      // Keep UI smooth if backend temporarily unreachable
    } finally {
      setAlertsLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 15000);
    return () => clearInterval(timer);
  }, [authUser?.role, pathname]);

  const handleOpenNotification = async (item) => {
    setShowAlerts(false);
    if (!item.isRead) {
      setNotifications((prev) => prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
      markNotificationRead(item._id).catch(() => {});
    }
    navigate(item.link || '/staff?tab=requests');
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  const handleLogoutClick = async () => {
    const ok = await confirmAction({
      title: 'Sign Out of Admin Panel',
      message: `Are you sure you want to end your active session (${authUser?.email || 'Super Admin'})?`,
      confirmText: 'Sign Out',
      cancelText: 'Stay Signed In',
      variant: 'warning'
    });
    if (ok) {
      onLogout?.();
      navigate('/login', { replace: true });
    }
  };

  const activeItem = useMemo(() => {
    if (pathname === '/my-profile') {
      return {
        label: 'My Profile & Personal Details',
        group: 'Account',
        phase: 'Self',
        desc: 'Update your contact, emergency, KYC/bank details, and password.'
      };
    }
    const all = adminMenuGroups.flatMap(g => g.items.map(it => ({ ...it, group: g.title })));
    return all.find(it => it.path === pathname) || all[0];
  }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-20 h-[68px] bg-[#F6F5F0]/90 backdrop-blur-xl border-b border-stone-200/80 px-4 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl bg-white border border-stone-200 text-stone-700 shrink-0"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex items-center relative shrink-0">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3" />
            <input
              type="text"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && globalQuery.trim()) {
                  showAlert(`Global Search: Matched records for "${globalQuery.trim()}".`, 'info');
                }
              }}
              placeholder="Search Adm #, staff, module..."
              className="pl-8 pr-3.5 py-1.5 rounded-full bg-white border border-stone-200/90 text-xs w-56 md:w-64 lg:w-72 text-stone-800 placeholder-stone-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          {financialYears.length === 0 ? (
            <button
              type="button"
              onClick={() => navigate('/calendar')}
              className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
              title="Create your first Financial / Academic Year"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Setup FY</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-stone-200/90 text-xs">
              <CalendarDays className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <select
                aria-label="Select Financial Year"
                value={selectedYearId}
                onChange={(e) => setSelectedYearId(e.target.value)}
                className="bg-transparent text-xs font-bold text-stone-800 focus:outline-none cursor-pointer pr-1"
              >
                {financialYears.map((fy) => (
                  <option key={fy._id} value={fy._id}>
                    FY {fy.label}{fy.isActive ? ' (Active)' : ''}
                  </option>
                ))}
              </select>
              {selectedYear?.isLocked && (
                <span title="This Financial Year is Locked (Read-Only)" className="text-amber-600 flex items-center">
                  <Lock className="w-3 h-3" />
                </span>
              )}
            </div>
          )}

          <div className="relative shrink-0">
            <button
              onClick={() => {
                const next = !showAlerts;
                setShowAlerts(next);
                if (next) loadNotifications();
              }}
              className="p-2 rounded-xl bg-white border border-stone-200/90 text-stone-600 hover:bg-stone-50 relative shrink-0 cursor-pointer"
              aria-label="Notifications"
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
                        onClick={handleMarkAllRead}
                        className="px-2 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCheck className="w-3 h-3" /> Read All
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={loadNotifications}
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
                        onClick={() => handleOpenNotification(item)}
                        className={`w-full text-left p-2.5 rounded-xl border transition-colors space-y-1 cursor-pointer ${
                          item.isRead
                            ? 'bg-stone-50/70 border-stone-200/60 text-stone-500'
                            : 'bg-teal-50/60 hover:bg-teal-100/60 border-teal-200 text-stone-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold truncate">{item.title}</span>
                          {!item.isRead && (
                            <span className="w-2 h-2 rounded-full bg-orange-600 shrink-0" />
                          )}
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

          <button
            onClick={() => navigate('/new-admission')}
            className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-teal-300 shrink-0" />
            <span className="hidden sm:inline">New Admission</span>
          </button>

          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-stone-200 shrink-0 whitespace-nowrap">
            <button
              type="button"
              onClick={() => navigate('/my-profile')}
              title="My Profile & Details"
              className="flex items-center gap-2 text-left hover:bg-stone-100/80 px-2 py-1 rounded-xl transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-700 to-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                {(authUser?.name || 'SA').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div className="leading-tight whitespace-nowrap">
                <div className="text-xs font-bold text-stone-900">{authUser?.name || 'Super Admin'}</div>
                <div className="text-[10px] font-semibold text-teal-700">
                  {authUser?.role === 'super_admin' ? 'Super Admin' : (authUser?.role || 'Super Admin')} • My Profile
                </div>
              </div>
            </button>
            <button
              onClick={handleLogoutClick}
              title="Sign Out"
              className="ml-1 p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Section Title, Breadcrumb & Action Bar */}
      <div className="px-4 sm:px-8 pt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-display font-extrabold text-stone-900 tracking-tight">
              {activeItem?.label || 'School Admin'}
            </h1>
            {activeItem?.phase && (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200/80">
                {activeItem.phase}
              </span>
            )}
            <span className="text-xs text-stone-400 font-medium">
              • School Admin &rsaquo; {activeItem?.group}
            </span>
          </div>
          <p className="text-xs text-stone-500">{activeItem?.desc}</p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap self-start lg:self-auto">
          <button
            onClick={() => showAlert(`Printing ${activeItem?.label} PDF...`, 'info')}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-stone-200/80 text-[11px] font-semibold text-stone-600 hover:text-teal-700 hover:border-teal-300 flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            <Printer className="w-3 h-3 shrink-0" /> Print
          </button>
          <button
            onClick={() => showAlert(`Exported ${activeItem?.label} Excel/CSV.`, 'success')}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-stone-200/80 text-[11px] font-semibold text-stone-600 hover:text-teal-700 hover:border-teal-300 flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            <Download className="w-3 h-3 shrink-0" /> Export
          </button>
          <button
            onClick={() => navigate('/audit-log')}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-stone-200/80 text-[11px] font-semibold text-stone-600 hover:text-teal-700 hover:border-teal-300 flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            <History className="w-3 h-3 shrink-0" /> Audit Log
          </button>
        </div>
      </div>
    </>
  );
}
