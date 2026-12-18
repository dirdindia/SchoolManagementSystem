import React, { useState } from 'react';
import {
  Menu, X, Search, Bell, Star, Printer, Download, History,
  ChevronLeft, ChevronRight, Globe, Calendar, ShieldCheck, CheckCircle2, Sparkles
} from 'lucide-react';

export function PanelLayout({
  panelTitle,
  port,
  accentColor = 'indigo',
  userName,
  userRole,
  menuGroups,
  activeId,
  onSelect,
  alerts = [],
  quickActionLabel,
  onQuickAction,
  onNotify,
  children
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [globalQuery, setGlobalQuery] = useState('');
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [lang, setLang] = useState('EN');
  const [showAlerts, setShowAlerts] = useState(false);
  const [pinnedIds, setPinnedIds] = useState(() => {
    const first = menuGroups?.[0]?.items?.[0]?.id;
    return first ? [first] : [];
  });

  const allItems = menuGroups.flatMap(g => g.items.map(it => ({ ...it, group: g.title })));
  const activeItem = allItems.find(it => it.id === activeId) || allItems[0];

  const accentMap = {
    indigo: { active: 'bg-indigo-600 text-white shadow-sm', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200', btn: 'bg-indigo-600 hover:bg-indigo-700' },
    violet: { active: 'bg-violet-600 text-white shadow-sm', badge: 'bg-violet-50 text-violet-700 border-violet-200', btn: 'bg-violet-600 hover:bg-violet-700' },
    emerald: { active: 'bg-emerald-600 text-white shadow-sm', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', btn: 'bg-emerald-600 hover:bg-emerald-700' },
    amber: { active: 'bg-amber-600 text-white shadow-sm', badge: 'bg-amber-50 text-amber-800 border-amber-200', btn: 'bg-amber-600 hover:bg-amber-700' },
    rose: { active: 'bg-rose-600 text-white shadow-sm', badge: 'bg-rose-50 text-rose-700 border-rose-200', btn: 'bg-rose-600 hover:bg-rose-700' },
    teal: { active: 'bg-teal-600 text-white shadow-sm', badge: 'bg-teal-50 text-teal-700 border-teal-200', btn: 'bg-teal-600 hover:bg-teal-700' },
    cyan: { active: 'bg-cyan-700 text-white shadow-sm', badge: 'bg-cyan-50 text-cyan-800 border-cyan-200', btn: 'bg-cyan-700 hover:bg-cyan-800' },
    purple: { active: 'bg-purple-600 text-white shadow-sm', badge: 'bg-purple-50 text-purple-700 border-purple-200', btn: 'bg-purple-600 hover:bg-purple-700' }
  };
  const theme = accentMap[accentColor] || accentMap.indigo;

  const togglePin = (e, id) => {
    e.stopPropagation();
    setPinnedIds(prev => (prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]));
  };

  const phaseStyle = (phase) => {
    if (phase === 'MVP') return 'bg-emerald-100 text-emerald-800';
    if (phase === 'P2') return 'bg-amber-100 text-amber-800';
    return 'bg-slate-200 text-slate-700';
  };

  const renderSidebarBody = (isMobile = false) => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src="/school-logo.svg" alt="GIS Logo" className="w-10 h-10 object-contain shrink-0" />
          {(sidebarOpen || isMobile) && (
            <div className="min-w-0">
              <div className="font-display font-black text-xs text-slate-900 truncate">
                Gurukul International
              </div>
              <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider truncate">
                {panelTitle} • :{port}
              </div>
            </div>
          )}
        </div>
        {isMobile ? (
          <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hidden lg:flex"
            title={sidebarOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Menu Filter */}
      {(sidebarOpen || isMobile) && (
        <div className="p-3 border-b border-slate-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Filter modules..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      )}

      {/* Pinned Favourites */}
      {(sidebarOpen || isMobile) && pinnedIds.length > 0 && !menuSearch && (
        <div className="px-3 pt-3 pb-1">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-2 mb-1.5 flex items-center gap-1">
            <Star className="w-3 h-3 text-amber-500 fill-amber-400" /> Pinned Favourites
          </div>
          <div className="space-y-1">
            {allItems.filter(it => pinnedIds.includes(it.id)).map(it => (
              <button
                key={`pin-${it.id}`}
                onClick={() => { onSelect(it.id); if (isMobile) setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                  activeId === it.id ? theme.active : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">{it.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Categorized Navigation Groups */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {menuGroups.map((group) => {
          const matching = group.items.filter(it =>
            it.label.toLowerCase().includes(menuSearch.toLowerCase()) ||
            (it.desc && it.desc.toLowerCase().includes(menuSearch.toLowerCase())) ||
            group.title.toLowerCase().includes(menuSearch.toLowerCase())
          );
          if (matching.length === 0) return null;

          return (
            <div key={group.title}>
              {(sidebarOpen || isMobile) && (
                <div className="px-2 mb-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    {group.title}
                  </span>
                  {group.tag && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {group.tag}
                    </span>
                  )}
                </div>
              )}

              <div className="space-y-1">
                {matching.map((item) => {
                  const isActive = activeId === item.id;
                  const isPinned = pinnedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => { onSelect(item.id); if (isMobile) setMobileMenuOpen(false); }}
                      title={item.label}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all group ${
                        isActive
                          ? theme.active
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="truncate">{(sidebarOpen || isMobile) ? item.label : item.label.slice(0, 2).toUpperCase()}</span>
                      {(sidebarOpen || isMobile) && (
                        <div className="flex items-center gap-1 shrink-0">
                          {item.phase && (
                            <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                              isActive ? 'bg-white/20 text-white' : phaseStyle(item.phase)
                            }`}>
                              {item.phase}
                            </span>
                          )}
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => togglePin(e, item.id)}
                            className={`opacity-0 group-hover:opacity-100 transition-opacity ${isPinned ? 'opacity-100' : ''}`}
                            title="Pin favourite"
                          >
                            <Star className={`w-3 h-3 ${isPinned ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Sidebar Bottom Attribution */}
      {(sidebarOpen || isMobile) && (
        <div className="p-3.5 border-t border-slate-200 bg-slate-50/80 text-[11px] text-slate-500">
          <div className="flex items-center justify-between font-bold text-slate-700">
            <span>CBSE 2130849</span>
            <span className="text-indigo-700">Powered by DIRD</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">{allItems.length} Doc Modules Loaded</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex">
      {/* Desktop Fixed Sidebar */}
      <aside className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 z-30 ${sidebarOpen ? 'w-72' : 'w-20'}`}>
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Slide-out Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {renderSidebarBody(true)}
          </div>
        </div>
      )}

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Standard Header Bar (Doc §3.3) */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-lg font-display font-extrabold text-slate-900 truncate">
                    {activeItem?.label || panelTitle}
                  </h1>
                  {activeItem?.phase && (
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${phaseStyle(activeItem.phase)}`}>
                      {activeItem.phase}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  {panelTitle} &rsaquo; {activeItem?.group} &bull; Single School ERP (New Delhi)
                </p>
              </div>
            </div>

            {/* Global Controls: Academic Year, Global Search, Language, Alerts, Action */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="hidden xl:flex items-center relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3" />
                <input
                  type="text"
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && globalQuery.trim()) {
                      onNotify?.(`Global Search: Found matching records for "${globalQuery.trim()}".`);
                    }
                  }}
                  placeholder="Global search (Adm #, Mobile, TC)..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs w-56 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <select
                value={academicYear}
                onChange={(e) => {
                  setAcademicYear(e.target.value);
                  onNotify?.(e.target.value === '2026-27' ? 'Switched to Active AY 2026-27' : `Switched to Read-Only Archive AY ${e.target.value}`);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
              >
                <option value="2026-27">AY 2026-27 (Active)</option>
                <option value="2025-26">AY 2025-26 (Read-Only)</option>
                <option value="2024-25">AY 2024-25 (Archive)</option>
              </select>

              <button
                onClick={() => {
                  const next = lang === 'EN' ? 'HI' : 'EN';
                  setLang(next);
                  onNotify?.(`Interface language switched to ${next === 'EN' ? 'English' : 'हिन्दी (Hindi)'}`);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1"
                title="Switch Language"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                <span>{lang}</span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowAlerts(!showAlerts)}
                  className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 relative"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {alerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                      {alerts.length}
                    </span>
                  )}
                </button>
                {showAlerts && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-50 space-y-2">
                    <div className="text-xs font-extrabold text-slate-900 pb-1 border-b border-slate-100">
                      Panel Alerts ({alerts.length})
                    </div>
                    {alerts.map((al, i) => (
                      <div key={i} className="p-2 rounded-xl bg-slate-50 text-[11px] text-slate-700">
                        {al}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {quickActionLabel && (
                <button
                  onClick={onQuickAction}
                  className={`px-3.5 py-2 rounded-xl text-white text-xs font-bold shadow-sm ${theme.btn}`}
                >
                  {quickActionLabel}
                </button>
              )}

              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-800 font-extrabold text-xs flex items-center justify-center">
                  {userName?.slice(0, 2).toUpperCase()}
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-bold text-slate-900">{userName}</div>
                  <div className="text-[10px] text-slate-500">{userRole}</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Past Academic Year Read-Only Banner (Doc §3.2) */}
        {academicYear !== '2026-27' && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-2 text-xs font-bold text-amber-900 flex items-center justify-between">
            <span>Read-Only Historical Mode: Viewing archived records for Academic Year {academicYear}. Edits disabled.</span>
            <button onClick={() => setAcademicYear('2026-27')} className="underline">Return to 2026-27</button>
          </div>
        )}

        {/* Standard Screen Quick Action Strip (Doc §3.3) */}
        <div className="px-4 sm:px-6 pt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-500 font-medium">
            {activeItem?.desc}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onNotify?.(`Printing ${activeItem?.label} report in official A4 school format...`)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1"
            >
              <Printer className="w-3 h-3" /> Print
            </button>
            <button
              onClick={() => onNotify?.(`Exported ${activeItem?.label} dataset (Excel/PDF).`)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1"
            >
              <Download className="w-3 h-3" /> Export
            </button>
            <button
              onClick={() => onNotify?.(`Audit Trail opened for ${activeItem?.label}: all changes logged with user & timestamp.`)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1"
            >
              <History className="w-3 h-3" /> Audit Trail
            </button>
          </div>
        </div>

        {/* Main Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export function ModuleScreenFallback({ item, panelName, rules = [], reports = [], onAction }) {
  const [note, setNote] = useState('');
  const [savedLogs, setSavedLogs] = useState([
    `${item?.label} initialized for AY 2026-27 • Role permissions & audit logging active.`
  ]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setSavedLogs(prev => [`Saved entry: ${note.trim()} (Logged in Audit Trail)`, ...prev]);
    onAction?.(`${item?.label}: Record saved and synced across linked panels.`);
    setNote('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">{item?.group}</span>
            <h2 className="text-lg font-display font-extrabold text-slate-900 mt-0.5">{item?.label}</h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">
            {item?.phase || 'MVP'} Module
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item?.desc}</p>

        <form onSubmit={handleSave} className="pt-2 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={`Add ${item?.label} action / record...`}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0"
          >
            Save & Sync
          </button>
        </form>

        <div className="space-y-2 pt-2">
          <div className="text-xs font-bold text-slate-700">Recent Activity & Audit Log</div>
          {savedLogs.map((log, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{log}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Business Rules & Validations ({panelName})</span>
          </div>
          {(rules.length > 0 ? rules : [
            'Role-based access & field-level data masking enforced.',
            'Every create/update action writes to the immutable Audit Log.',
            'Linked downstream notifications respect DLT & quiet-hour policies.'
          ]).map((r, i) => (
            <div key={i} className="p-2.5 rounded-xl bg-slate-50 text-xs text-slate-600 border border-slate-100">
              {r}
            </div>
          ))}
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Reports & Print Formats</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(reports.length > 0 ? reports : ['PDF Summary', 'Excel Export', 'QR Verified Print']).map((rep, i) => (
              <button
                key={i}
                onClick={() => onAction?.(`Generated "${rep}" for ${item?.label}`)}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200"
              >
                {rep}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
