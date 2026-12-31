import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Bell, Printer, LogOut, Lock, RefreshCw, CheckCheck, Users } from 'lucide-react';
import { parentMenuGroups } from '../menuConfig';
import { useParentPortal } from '../context/ParentPortalContext';
import {
  fetchParentNotifications,
  markAllParentNotificationsRead,
  markParentNotificationRead
} from '../services/parentPortalApi';

const TAB_TO_PATH = {
  home: '/',
  notices: '/notices',
  timetable: '/timetable',
  attendance: '/attendance',
  homework: '/homework',
  lms: '/lms',
  exams: '/exams',
  library: '/library',
  fees: '/fees',
  leave: '/leave',
  transport: '/transport',
  certificates: '/id-card',
  'certificates-req': '/certificates',
  messages: '/messages',
  grievance: '/grievance',
  clubs: '/id-card'
};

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
    guardianName,
    childrenList,
    activeChildId,
    setActiveChildId,
    student,
    enrollment,
    financialYears,
    selectedYearId,
    setSelectedYearId,
    notify,
    onLogout
  } = useParentPortal();

  const [showAlerts, setShowAlerts] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const knownNotifIdsRef = useRef(new Set());
  const firstNotifLoadRef = useRef(true);

  const allItems = parentMenuGroups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.title })));
  const activeItem = allItems.find((it) => it.path === pathname) || allItems[0];
  const selectedYear = financialYears.find((y) => y._id === selectedYearId) || financialYears[0] || null;

  const userName = guardianName || student?.guardianName || 'Parent';
  const userRole = student
    ? `${student.name}${enrollment ? ` (${enrollment.className}-${enrollment.sectionName})` : ''}`
    : 'Guardian Desk';

  const loadNotifications = async () => {
    if (!auth?.token) return;
    setAlertsLoading(true);
    try {
      const res = await fetchParentNotifications();
      const rows = res.data || [];
      setNotifications(rows);
      setUnreadCount(res.unreadCount || 0);

      if (!firstNotifLoadRef.current) {
        const newestUnread = rows.find((item) => !item.isRead && !knownNotifIdsRef.current.has(item._id));
        if (newestUnread) {
          notify(`${newestUnread.title}: ${newestUnread.message}`);
        }
      }

      knownNotifIdsRef.current = new Set(rows.map((r) => r._id));
      firstNotifLoadRef.current = false;
    } catch {
      // Keep UI responsive
    } finally {
      setAlertsLoading(false);
    }
  };

  useEffect(() => {
    if (!auth?.token) return;
    firstNotifLoadRef.current = true;
    loadNotifications();
    const timer = setInterval(loadNotifications, 15000);
    return () => clearInterval(timer);
  }, [auth?.token, activeChildId, pathname]);

  const handleOpenNotification = (item) => {
    if (!item.isRead) {
      setNotifications((prev) => prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
      markParentNotificationRead(item._id).catch(() => {});
    }
    if (item.targetTab) {
      navigate(item.targetTab.startsWith('/') ? item.targetTab : TAB_TO_PATH[item.targetTab] || '/');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllParentNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      notify(err.message || 'Failed to mark notifications read');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 bg-[#FDFCFA]/95 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl bg-stone-100 text-stone-700 shrink-0 cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-display font-extrabold text-stone-900 truncate">
              {activeItem?.label || 'Parent & Guardian Desk'}
            </h1>
            <p className="text-[11px] text-stone-500 truncate">
              {activeItem?.desc || 'Parent & Guardian Desk'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          {childrenList.length > 0 && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-teal-50/90 border border-teal-200 shrink-0">
              <Users className="w-3.5 h-3.5 text-teal-800 shrink-0" />
              <select
                value={activeChildId}
                onChange={(e) => {
                  const next = e.target.value;
                  setActiveChildId(next);
                  const chosen = childrenList.find((c) => c._id === next);
                  if (chosen) notify(`Viewing ${chosen.name} (${chosen.classLabel})`);
                }}
                aria-label="Select Child"
                className="bg-transparent text-xs font-bold text-teal-900 focus:outline-none cursor-pointer max-w-[140px] truncate"
              >
                {childrenList.map((ch) => (
                  <option key={ch._id} value={ch._id}>
                    {ch.name} ({ch.classLabel})
                  </option>
                ))}
              </select>
            </div>
          )}

          {financialYears.length > 0 && (
            <select
              value={selectedYearId}
              onChange={(e) => setSelectedYearId(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-stone-100 border border-stone-200/80 text-xs font-bold text-stone-800 focus:outline-none shrink-0"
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
                        onClick={() => {
                          setShowAlerts(false);
                          handleOpenNotification(item);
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

          <button
            type="button"
            onClick={() => navigate('/id-card')}
            className="hidden xl:inline-flex items-center px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            Child ID Card
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden sm:inline-flex p-2 rounded-xl bg-stone-100 hover:bg-stone-200/70 text-stone-700 shrink-0 cursor-pointer"
            title="Print Page"
          >
            <Printer className="w-4 h-4" />
          </button>

          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-stone-200 shrink-0 whitespace-nowrap">
            <div className="w-8 h-8 rounded-full bg-teal-50 border border-teal-200 text-teal-800 font-extrabold text-xs flex items-center justify-center shrink-0">
              {userName.slice(0, 2).toUpperCase()}
            </div>
            <div className="leading-tight max-w-[135px] min-w-0">
              <div className="text-xs font-bold text-stone-900 truncate">{userName}</div>
              <div className="text-[10px] text-stone-500 truncate">{userRole}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onLogout?.();
              navigate('/login', { replace: true });
            }}
            title="Sign out"
            className="p-2 rounded-xl bg-stone-100 hover:bg-rose-50 hover:text-rose-700 text-stone-600 shrink-0 cursor-pointer"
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
    </>
  );
}
