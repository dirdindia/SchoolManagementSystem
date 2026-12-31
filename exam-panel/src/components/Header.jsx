import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Bell, LogOut, Lock, RefreshCw, CheckCheck } from 'lucide-react';
import { examMenuGroups } from '../menuConfig';
import { useExamPortal } from '../context/ExamPortalContext';
import {
  fetchExamNotifications,
  markAllExamNotificationsRead,
  markExamNotificationRead
} from '../services/examPortalApi';

function formatShortTime(isoDate) {
  if (!isoDate) return 'Just now';
  const diffMin = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(isoDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export function Header({ onOpenMobileMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const {
    auth,
    user,
    financialYears,
    selectedYearId,
    setSelectedYearId,
    notify,
    onLogout
  } = useExamPortal();

  const [showAlerts, setShowAlerts] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const knownIdsRef = useRef(new Set());
  const firstLoadRef = useRef(true);

  const allItems = examMenuGroups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.title })));
  const activeItem = allItems.find((it) => it.path === pathname) || allItems[0];
  const selectedYear = financialYears.find((y) => y._id === selectedYearId) || financialYears[0] || null;

  const loadNotifications = async () => {
    if (!auth?.token) return;
    setAlertsLoading(true);
    try {
      const res = await fetchExamNotifications();
      const rows = res.data || [];
      setNotifications(rows);
      setUnreadCount(res.unreadCount || 0);

      if (!firstLoadRef.current) {
        const fresh = rows.find((item) => !item.isRead && !knownIdsRef.current.has(item._id));
        if (fresh) {
          notify(`${fresh.title}: ${fresh.message}`);
        }
      }
      knownIdsRef.current = new Set(rows.map((r) => r._id));
      firstLoadRef.current = false;
    } catch {
      // keep UI responsive
    } finally {
      setAlertsLoading(false);
    }
  };

  useEffect(() => {
    if (!auth?.token) return;
    loadNotifications();
    const timer = setInterval(loadNotifications, 20000);
    return () => clearInterval(timer);
  }, [auth?.token, pathname]);

  const handleOpenNotification = (item) => {
    if (!item.isRead) {
      setNotifications((prev) => prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
      markExamNotificationRead(item._id).catch(() => {});
    }
    setShowAlerts(false);
    navigate('/results');
  };

  const handleMarkAllRead = async () => {
    await markAllExamNotificationsRead().catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <>
      <header className="no-print sticky top-0 z-20 bg-[#FDFCFA]/95 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-8 h-[68px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl bg-stone-100 text-stone-700 cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-display font-extrabold text-stone-900 truncate">
              {activeItem?.label || 'Examination Controller Desk'}
            </h1>
            <p className="text-[11px] text-stone-500 truncate">
              {activeItem?.desc || 'Examination & Results Desk'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {financialYears.length > 0 && (
            <select
              value={selectedYearId}
              onChange={(e) => setSelectedYearId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-stone-100 border border-stone-200/80 text-xs font-bold text-stone-800 focus:outline-none whitespace-nowrap"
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
                if (next) loadNotifications();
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
                  <span>Exam Alerts ({unreadCount} Unread)</span>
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
                  <div className="py-5 text-center text-[11px] text-stone-500">No exam alerts yet.</div>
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
                          {!item.isRead && <span className="w-2 h-2 rounded-full bg-orange-600 shrink-0" />}
                        </div>
                        <div className="text-[11px] leading-snug">{item.message}</div>
                        <div className="text-[10px] text-stone-400">{formatShortTime(item.createdAt)}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-stone-200">
            <div className="text-right">
              <div className="text-xs font-bold text-stone-900 leading-tight whitespace-nowrap">
                {user?.name || 'Exam Controller'}
              </div>
              <div className="text-[10px] text-stone-500 uppercase tracking-wide">
                {user?.role?.replace('_', ' ') || 'exam controller'}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="p-2 rounded-xl bg-stone-100 hover:bg-rose-50 hover:text-rose-700 text-stone-600 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {selectedYear?.isLocked && (
        <div className="no-print mx-4 sm:mx-8 mt-4 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            Financial Year <strong>{selectedYear.label}</strong> is locked. Marks &amp; term setup are read-only.
          </span>
        </div>
      )}
    </>
  );
}
