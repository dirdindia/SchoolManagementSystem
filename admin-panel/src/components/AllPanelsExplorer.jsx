import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ExternalLink, Download, RefreshCw, CheckCircle2,
  ShieldCheck, Eye, X, ChevronRight, Sparkles, Database, UserCheck, LayoutGrid, PanelLeft
} from 'lucide-react';
import { operationalPanelsCatalog, getMenuDataset } from '../allPanelsMenuData';

const kpiToneMap = {
  indigo: 'bg-[#F6F5F0] border-stone-200/90 text-stone-900',
  emerald: 'bg-teal-50/70 border-teal-200/80 text-teal-900',
  amber: 'bg-orange-50/70 border-orange-200/80 text-orange-900',
  rose: 'bg-rose-50/70 border-rose-200/80 text-rose-900'
};

export function AllPanelsExplorer({ onNotify, initialPanelId = 'principal-panel', teachers = [] }) {
  const [viewMode, setViewMode] = useState('explorer'); // 'explorer' | 'overview'
  const [selectedPanelId, setSelectedPanelId] = useState(initialPanelId);
  const [selectedMenuId, setSelectedMenuId] = useState('dashboard');
  const [selectedTeacherId, setSelectedTeacherId] = useState('ALL');
  const [globalQuery, setGlobalQuery] = useState('');
  const [panelMenuFilter, setPanelMenuFilter] = useState('');
  const [tableFilter, setTableFilter] = useState('');
  const [inspectedRow, setInspectedRow] = useState(null);
  const [auditedKeys, setAuditedKeys] = useState({});

  const totalMenus = useMemo(
    () => operationalPanelsCatalog.reduce((sum, p) => sum + p.menus.length, 0),
    []
  );

  const selectedPanel = useMemo(
    () => operationalPanelsCatalog.find(p => p.id === selectedPanelId) || operationalPanelsCatalog[0],
    [selectedPanelId]
  );

  const visiblePanelMenus = useMemo(() => {
    if (!panelMenuFilter.trim()) return selectedPanel.menus;
    const q = panelMenuFilter.toLowerCase();
    return selectedPanel.menus.filter(m => m.label.toLowerCase().includes(q) || m.id.toLowerCase().includes(q));
  }, [selectedPanel, panelMenuFilter]);

  const selectedMenu = useMemo(
    () => selectedPanel.menus.find(m => m.id === selectedMenuId) || selectedPanel.menus[0],
    [selectedPanel, selectedMenuId]
  );

  const selectedTeacherObj = useMemo(() => {
    if (selectedPanel.id !== 'staff-panel' || selectedTeacherId === 'ALL') return null;
    return teachers.find(t => t.id === selectedTeacherId) || null;
  }, [selectedPanel.id, selectedTeacherId, teachers]);

  const activeDataset = useMemo(
    () => getMenuDataset(selectedPanel.id, selectedMenu, selectedTeacherObj),
    [selectedPanel.id, selectedMenu, selectedTeacherObj]
  );

  const filteredRows = useMemo(() => {
    if (!tableFilter.trim()) return activeDataset.rows;
    const q = tableFilter.toLowerCase();
    return activeDataset.rows.filter(r => r.some(cell => String(cell).toLowerCase().includes(q)));
  }, [activeDataset, tableFilter]);

  const globalSearchHits = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const hits = [];
    for (const panel of operationalPanelsCatalog) {
      for (const menu of panel.menus) {
        if (
          menu.label.toLowerCase().includes(q) ||
          menu.desc.toLowerCase().includes(q) ||
          panel.name.toLowerCase().includes(q) ||
          String(panel.port).includes(q)
        ) {
          hits.push({ panel, menu });
        }
      }
    }
    return hits.slice(0, 18);
  }, [globalQuery]);

  const handleSelectPanel = (panelId) => {
    const targetPanel = operationalPanelsCatalog.find(p => p.id === panelId);
    setSelectedPanelId(panelId);
    setSelectedMenuId(targetPanel?.menus[0]?.id || 'dashboard');
    setPanelMenuFilter('');
    setTableFilter('');
  };

  const handleJumpToPanelMenu = (panelId, menuId) => {
    setSelectedPanelId(panelId);
    setSelectedMenuId(menuId);
    setViewMode('explorer');
    setGlobalQuery('');
    setPanelMenuFilter('');
    setTableFilter('');
  };

  const handleMarkAudited = (rowIdx) => {
    const auditKey = `${selectedPanel.id}:${selectedMenu.id}:${rowIdx}`;
    setAuditedKeys(prev => ({ ...prev, [auditKey]: true }));
    onNotify(`Admin verified ${selectedPanel.shortName} -> ${selectedMenu.label} record!`);
    setInspectedRow(null);
  };

  return (
    <div className="space-y-5">
      {/* Row Inspection Drawer Modal */}
      <AnimatePresence>
        {inspectedRow && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInspectedRow(null)}
              className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-lg bg-white rounded-[28px] border border-stone-200 shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                    {selectedPanel.shortName} (:{selectedPanel.port}) • {selectedMenu.label}
                  </span>
                  <h3 className="text-base font-display font-extrabold text-stone-900 mt-2">
                    Live Record Full Audit Details
                  </h3>
                </div>
                <button
                  onClick={() => setInspectedRow(null)}
                  className="p-1.5 rounded-xl bg-stone-100 text-stone-500 hover:text-stone-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {activeDataset.columns.map((col, idx) => (
                  <div key={col} className="p-3 rounded-2xl bg-[#F6F5F0] border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <span className="font-semibold text-stone-500">{col}</span>
                    <span className="font-bold text-stone-900 sm:text-right">{inspectedRow.row[idx]}</span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 text-xs text-teal-900">
                <strong className="block mb-0.5">Operational Sync Rule:</strong>
                {activeDataset.rule}
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-100">
                <button
                  onClick={() => handleMarkAudited(inspectedRow.idx)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-teal-300" /> Mark Admin Verified
                </button>
                <a
                  href={`http://localhost:${selectedPanel.port}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open :{selectedPanel.port}
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Unified Studio Header + Integrated Global Search Bar */}
      <div className="bento-card studio-dot-grid rounded-[28px] p-5 sm:p-6 space-y-4 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200/80 text-[11px] font-bold">
                <Database className="w-3.5 h-3.5 text-teal-600" />
                {operationalPanelsCatalog.length} Operational Panels • {totalMenus} Menus Live
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-stone-600 border border-stone-200/90 text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                Student & Parent Portals Excluded
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-extrabold text-stone-900 tracking-tight">
              Cross-Panel Live Telemetry & Menu Explorer
            </h2>
          </div>

          <div className="inline-flex bg-stone-100 p-1 rounded-xl border border-stone-200/80 shrink-0 self-start lg:self-auto">
            <button
              onClick={() => setViewMode('explorer')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                viewMode === 'explorer' ? 'bg-[#0F2A26] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <PanelLeft className="w-3.5 h-3.5" /> Menu Explorer
            </button>
            <button
              onClick={() => setViewMode('overview')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                viewMode === 'overview' ? 'bg-[#0F2A26] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> 12 Panels Cards
            </button>
          </div>
        </div>

        {/* Clean Integrated Global Search */}
        <div className="relative">
          <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs px-3.5 py-2 flex items-center gap-2.5 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/15 transition-all">
            <Search className="w-4 h-4 text-stone-400 shrink-0" />
            <input
              type="text"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Search any of 180 menus across all 12 panels (e.g. Defaulters, Payroll, Lab Attendance, Hall Tickets, Mess, Sick Room)..."
              className="w-full text-xs sm:text-[13px] text-stone-800 placeholder:text-stone-400 bg-transparent focus:outline-none py-0.5"
            />
            {globalQuery && (
              <button
                onClick={() => setGlobalQuery('')}
                className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-600 hover:text-stone-900 text-xs font-semibold shrink-0"
              >
                Clear
              </button>
            )}
          </div>

          {globalQuery.trim() && (
            <div className="mt-2 bg-white rounded-2xl border border-teal-200 shadow-xl p-3 max-h-80 overflow-y-auto space-y-1.5 z-30 relative">
              <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700 px-2 py-1">
                {globalSearchHits.length} Matching Menus Found
              </p>
              {globalSearchHits.length === 0 ? (
                <p className="text-xs text-stone-500 px-2 py-3">No matching menus found for "{globalQuery}".</p>
              ) : (
                globalSearchHits.map(({ panel, menu }) => (
                  <button
                    key={`${panel.id}:${menu.id}`}
                    onClick={() => handleJumpToPanelMenu(panel.id, menu.id)}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-teal-50/70 border border-transparent hover:border-teal-200 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-700 border border-stone-200">
                          {panel.shortName}
                        </span>
                        <span className="text-xs font-bold text-stone-900 truncate">{menu.label}</span>
                      </div>
                      <p className="text-[11px] text-stone-500 truncate mt-0.5">{menu.desc}</p>
                    </div>
                    <span className="text-[11px] font-bold text-teal-700 shrink-0 flex items-center gap-0.5 whitespace-nowrap">
                      View Data <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* MODE A: 12 PANELS BENTO CARDS */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {operationalPanelsCatalog.map((panel, idx) => (
            <motion.div
              key={panel.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.025 }}
              className="bento-card rounded-[24px] p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F6F5F0] text-stone-800 border border-stone-200">
                    <span className={`w-1.5 h-1.5 rounded-full ${panel.dotClass}`} />
                    {panel.shortName}
                  </span>
                  <span className="text-[11px] font-bold text-stone-500">{panel.menus.length} Menus</span>
                </div>
                <h4 className="text-sm font-display font-extrabold text-stone-900">{panel.name}</h4>
                <p className="text-xs text-stone-500 mt-0.5">Head: {panel.head}</p>
                <p className="text-xs font-semibold text-teal-800 mt-3 p-3 rounded-2xl bg-teal-50/50 border border-teal-200/70">
                  {panel.liveSummary}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {panel.menus.slice(0, 4).map(m => (
                    <button
                      key={m.id}
                      onClick={() => handleJumpToPanelMenu(panel.id, m.id)}
                      className="px-2.5 py-1 rounded-lg bg-[#F6F5F0] hover:bg-teal-50 border border-stone-200/80 text-[10px] font-semibold text-stone-700 hover:text-teal-800 transition-colors"
                    >
                      {m.label}
                    </button>
                  ))}
                  {panel.menus.length > 4 && (
                    <span className="px-2 py-1 text-[10px] font-semibold text-stone-400">
                      +{panel.menus.length - 4} more
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-stone-100">
                <button
                  onClick={() => handleJumpToPanelMenu(panel.id, panel.menus[0].id)}
                  className="flex-1 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold transition-colors"
                >
                  Open All {panel.menus.length} Menus &rarr;
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* MODE B: MENU-BY-MENU DATA EXPLORER */}
      {viewMode === 'explorer' && (
        <div className="space-y-4">
          {/* All 12 Panel Selector Pills Visible Together (Zero Hidden Horizontal Scroll) */}
          <div className="bg-white p-2.5 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-wrap items-center gap-1.5">
            {operationalPanelsCatalog.map(panel => {
              const isSelected = panel.id === selectedPanel.id;
              return (
                <button
                  key={panel.id}
                  onClick={() => handleSelectPanel(panel.id)}
                  className={`px-3.5 py-2 rounded-xl text-left flex items-center gap-2 shrink-0 whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-[#0F2A26] text-white shadow-sm'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-teal-400' : panel.dotClass}`} />
                  <span className="text-xs font-bold">{panel.shortName}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                    isSelected ? 'bg-white/15 text-teal-200' : 'bg-stone-100 text-stone-500'
                  }`}>
                    {panel.menus.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Option B: Faculty Drill-Down Filter when viewing Teacher Panel */}
          {selectedPanel.id === 'staff-panel' && (
            <div className="bg-teal-50/75 border border-teal-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0F2A26] text-teal-300 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-display font-bold text-stone-900">
                      Faculty Drill-Down Scope (Individual vs Aggregate)
                    </h4>
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-teal-800 border border-teal-200 text-[10px] font-bold">
                      {selectedTeacherObj ? `Viewing: ${selectedTeacherObj.name}` : 'All 180 Faculty Aggregate'}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-600 mt-0.5">
                    {selectedTeacherObj
                      ? `${selectedTeacherObj.subject} • Classes: ${selectedTeacherObj.classes} • Check-In: ${selectedTeacherObj.checkIn}`
                      : 'Switch between school-wide metrics or select any teacher to inspect Timetable, Attendance, Homework & Gradebook.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={selectedTeacherId}
                  onChange={(e) => { setSelectedTeacherId(e.target.value); setTableFilter(''); }}
                  className="px-3 py-2 rounded-xl bg-white border border-teal-300 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-teal-500/25"
                >
                  <option value="ALL">All 180 Faculty (School-Wide Aggregate)</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.id} — {t.name} ({t.dept})
                    </option>
                  ))}
                </select>
                {selectedTeacherId !== 'ALL' && (
                  <button
                    onClick={() => setSelectedTeacherId('ALL')}
                    className="px-3 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-700"
                  >
                    Reset to All
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Main Asymmetric Split Explorer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Sidebar: Panel Info + Quick Filter + All Menus */}
            <div className="lg:col-span-4 bento-card rounded-[26px] overflow-hidden">
              <div className="p-4 sm:p-5 bg-gradient-to-br from-[#0F2A26] to-[#163B36] text-white space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-teal-200 text-[10px] font-bold">
                    {selectedPanel.shortName} Panel
                  </span>
                  <span className="text-[11px] font-semibold text-teal-200/90">{selectedPanel.menus.length} Menus</span>
                </div>
                <h4 className="text-sm font-display font-extrabold tracking-tight">{selectedPanel.name}</h4>
                <p className="text-[11px] text-stone-300">Head: {selectedPanel.head}</p>
              </div>

              <div className="p-3 border-b border-stone-100">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={panelMenuFilter}
                    onChange={(e) => setPanelMenuFilter(e.target.value)}
                    placeholder={`Filter ${selectedPanel.shortName} menus...`}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="p-2 max-h-[500px] overflow-y-auto space-y-1">
                {visiblePanelMenus.map((m, idx) => {
                  const active = m.id === selectedMenu.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => { setSelectedMenuId(m.id); setTableFilter(''); }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-all ${
                        active
                          ? 'bg-teal-50 border border-teal-200/90 text-teal-900 shadow-2xs'
                          : 'hover:bg-stone-50 text-stone-700 border border-transparent'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <span className={`w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                          active ? 'bg-[#0F2A26] text-teal-300' : 'bg-stone-100 text-stone-500'
                        }`}>
                          {idx + 1}
                        </span>
                        <span className={`text-xs truncate ${active ? 'font-bold' : 'font-medium'}`}>{m.label}</span>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                        m.phase === 'MVP' ? 'bg-teal-100/70 text-teal-800' :
                        m.phase === 'P2' ? 'bg-orange-50 text-orange-800' :
                        'bg-stone-100 text-stone-600'
                      }`}>
                        {m.phase}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Pane: Selected Menu Data Studio */}
            <motion.div
              key={`${selectedPanel.id}:${selectedMenu.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:col-span-8 bento-card rounded-[26px] p-5 sm:p-6 space-y-5"
            >
              {/* Menu Data Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-stone-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                      {selectedPanel.shortName} Menu
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold font-mono">
                      {selectedMenu.id}
                    </span>
                  </div>
                  <h3 className="text-lg font-display font-extrabold text-stone-900">{selectedMenu.label}</h3>
                  <p className="text-xs text-stone-500 mt-0.5">{selectedMenu.desc}</p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0 whitespace-nowrap">
                  <button
                    onClick={() => onNotify(`Exported ${selectedPanel.shortName} -> ${selectedMenu.label} CSV (${filteredRows.length} rows)`)}
                    className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> CSV
                  </button>
                  <button
                    onClick={() => onNotify(`Synced live telemetry from ${selectedPanel.name} (:${selectedPanel.port})`)}
                    className="px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Sync
                  </button>
                  <a
                    href={`http://localhost:${selectedPanel.port}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-teal-300" /> Open :{selectedPanel.port}
                  </a>
                </div>
              </div>

              {/* Menu KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                {activeDataset.kpis.map(k => (
                  <div key={k.label} className={`p-3.5 rounded-2xl border ${kpiToneMap[k.tone] || kpiToneMap.indigo}`}>
                    <span className="text-[11px] font-semibold opacity-75 block">{k.label}</span>
                    <span className="text-base font-display font-extrabold mt-0.5 block">{k.value}</span>
                  </div>
                ))}
              </div>

              {/* Table Filter Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tableFilter}
                    onChange={(e) => setTableFilter(e.target.value)}
                    placeholder={`Filter ${selectedMenu.label} records...`}
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:outline-none focus:bg-white focus:border-teal-500"
                  />
                </div>
                <span className="text-[11px] font-semibold text-stone-500">
                  {filteredRows.length} live records • Click any row to audit
                </span>
              </div>

              {/* Menu Live Data Table */}
              <div className="overflow-x-auto rounded-2xl border border-stone-200/80">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F6F5F0] text-[11px] uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
                    <tr>
                      {activeDataset.columns.map(col => (
                        <th key={col} className="px-4 py-3 font-semibold">{col}</th>
                      ))}
                      <th className="px-4 py-3 font-semibold text-right">Audit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredRows.length === 0 ? (
                      <tr>
                        <td colSpan={activeDataset.columns.length + 1} className="px-4 py-8 text-center text-stone-400">
                          No rows match "{tableFilter}".
                        </td>
                      </tr>
                    ) : (
                      filteredRows.map((row, rIdx) => {
                        const isAudited = auditedKeys[`${selectedPanel.id}:${selectedMenu.id}:${rIdx}`];
                        return (
                          <tr
                            key={rIdx}
                            onClick={() => setInspectedRow({ row, idx: rIdx })}
                            className="hover:bg-teal-50/40 cursor-pointer transition-colors"
                          >
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className={`px-4 py-3 ${cIdx === 0 ? 'font-mono font-bold text-stone-900' : 'text-stone-700'}`}>
                                {cIdx === row.length - 1 ? (
                                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                    String(cell).toLowerCase().includes('hold') || String(cell).toLowerCase().includes('due') || String(cell).toLowerCase().includes('alert') || String(cell).toLowerCase().includes('bunk') || String(cell).toLowerCase().includes('urgent') || String(cell).toLowerCase().includes('delay') || String(cell).toLowerCase().includes('flag')
                                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                                      : String(cell).toLowerCase().includes('pending') || String(cell).toLowerCase().includes('open') || String(cell).toLowerCase().includes('review') || String(cell).toLowerCase().includes('inside')
                                      ? 'bg-orange-50 text-orange-800 border-orange-200'
                                      : 'bg-teal-50 text-teal-800 border-teal-200'
                                  }`}>
                                    {cell}
                                  </span>
                                ) : (
                                  cell
                                )}
                              </td>
                            ))}
                            <td className="px-4 py-3 text-right">
                              {isAudited ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 whitespace-nowrap">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:underline whitespace-nowrap">
                                  <Eye className="w-3.5 h-3.5" /> Inspect
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Integration Rule */}
              <div className="p-3.5 rounded-2xl bg-[#F6F5F0] border border-stone-200/80 flex items-start gap-2.5 text-xs text-stone-600">
                <Sparkles className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-stone-900">Panel Integration Note: </strong>
                  {activeDataset.rule}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}
