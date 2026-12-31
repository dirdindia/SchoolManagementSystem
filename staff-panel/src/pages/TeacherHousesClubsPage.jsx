import React, { useEffect, useState } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  Users
} from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import {
  awardHousePoints,
  createSchoolClub,
  deleteHousePointEntry,
  deleteSchoolClub,
  fetchTeacherHousesAndClubs
} from '../services/staffPortalApi';

export function TeacherHousesClubsPage() {
  const { currentYear, selectedYearId, notify: onNotify } = useStaffPortal();

  const [leaderboard, setLeaderboard] = useState([]);
  const [entries, setEntries] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [students, setStudents] = useState([]);
  const [houseFilter, setHouseFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  const [formTab, setFormTab] = useState('points');
  const [feedTab, setFeedTab] = useState('ledger');
  const [saving, setSaving] = useState(false);

  const [pointForm, setPointForm] = useState({
    houseName: '',
    title: '',
    category: 'Academic',
    points: 10,
    studentId: '',
    awardedDate: new Date().toISOString().slice(0, 10),
    remarks: ''
  });

  const [clubForm, setClubForm] = useState({
    name: '',
    category: 'STEM',
    schedule: 'Every Friday • 2:30 PM',
    venue: 'Activity Hall',
    maxMembers: 40,
    description: ''
  });

  async function loadData() {
    if (!selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchTeacherHousesAndClubs({
        financialYearId: selectedYearId,
        houseName: houseFilter,
        page,
        limit: 8
      });
      const d = res.data || {};
      setLeaderboard(d.leaderboard || []);
      setEntries(d.entries || []);
      setClubs(d.clubs || []);
      setStudents(d.students || []);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
      if ((d.leaderboard || []).length && !pointForm.houseName) {
        setPointForm((prev) => ({ ...prev, houseName: d.leaderboard[0].name }));
      }
    } catch (err) {
      onNotify?.(err.message || 'Failed to load house points and clubs.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [selectedYearId, houseFilter, page]);

  async function handleAwardSubmit(e) {
    e.preventDefault();
    if (!selectedYearId || !pointForm.houseName || !pointForm.title.trim()) {
      onNotify?.('Please select House and enter Achievement Title.');
      return;
    }
    setSaving(true);
    try {
      const res = await awardHousePoints({
        financialYearId: selectedYearId,
        ...pointForm,
        points: Number(pointForm.points)
      });
      onNotify?.(res.message || 'House points recorded!');
      setPointForm((prev) => ({
        ...prev,
        title: '',
        points: 10,
        studentId: '',
        remarks: ''
      }));
      setPage(1);
      await loadData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to record house points.');
    } finally {
      setSaving(false);
    }
  }

  async function handleClubSubmit(e) {
    e.preventDefault();
    if (!selectedYearId || !clubForm.name.trim()) {
      onNotify?.('Club name is required.');
      return;
    }
    setSaving(true);
    try {
      const res = await createSchoolClub({
        financialYearId: selectedYearId,
        ...clubForm,
        maxMembers: Number(clubForm.maxMembers || 40)
      });
      onNotify?.(res.message || 'School club created!');
      setClubForm({
        name: '',
        category: 'STEM',
        schedule: 'Every Friday • 2:30 PM',
        venue: 'Activity Hall',
        maxMembers: 40,
        description: ''
      });
      setFeedTab('clubs');
      await loadData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to create club.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletePoint(id) {
    try {
      const res = await deleteHousePointEntry(id);
      onNotify?.(res.message || 'Entry deleted.');
      await loadData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to remove entry.');
    }
  }

  async function handleDeleteClub(id) {
    try {
      const res = await deleteSchoolClub(id);
      onNotify?.(res.message || 'Club deleted.');
      await loadData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to remove club.');
    }
  }

  return (
    <div className="space-y-6">
      {/* Leaderboard Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {leaderboard.map((h, idx) => (
          <div key={h.name} className="bento-card p-5 rounded-[24px] flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                Rank #{idx + 1}
              </span>
              <span className="text-[11px] font-semibold text-stone-500">{h.studentCount} Students</span>
            </div>
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-600" />
                {h.name} House
              </h3>
              {h.motto && <p className="text-[11px] text-stone-500 mt-0.5">{h.motto}</p>}
            </div>
            <div className="pt-2 border-t border-stone-100 flex items-baseline justify-between">
              <span className="text-2xl font-display font-extrabold text-teal-800 tabular-nums">
                {h.totalPoints} pts
              </span>
              <span className="text-[11px] text-stone-400">{h.entriesCount} awards</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Forms */}
        <div className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4 text-xs">
          <div className="flex bg-stone-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setFormTab('points')}
              className={`flex-1 py-2 rounded-lg font-bold cursor-pointer ${
                formTab === 'points' ? 'bg-white text-[#0F2A26] shadow-2xs' : 'text-stone-600'
              }`}
            >
              Award House Points
            </button>
            <button
              type="button"
              onClick={() => setFormTab('club')}
              className={`flex-1 py-2 rounded-lg font-bold cursor-pointer ${
                formTab === 'club' ? 'bg-white text-[#0F2A26] shadow-2xs' : 'text-stone-600'
              }`}
            >
              Create Club
            </button>
          </div>

          {formTab === 'points' ? (
            <form onSubmit={handleAwardSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">House *</label>
                  <select
                    value={pointForm.houseName}
                    onChange={(e) => setPointForm({ ...pointForm, houseName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
                  >
                    {leaderboard.map((h) => (
                      <option key={h.name} value={h.name}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Category</label>
                  <select
                    value={pointForm.category}
                    onChange={(e) => setPointForm({ ...pointForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
                  >
                    {['Academic', 'Sports', 'Cultural', 'Discipline', 'Community'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Activity / Achievement Title *</label>
                <input
                  type="text"
                  required
                  value={pointForm.title}
                  onChange={(e) => setPointForm({ ...pointForm, title: e.target.value })}
                  placeholder="e.g. Inter-House Science Quiz 1st Prize"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Points (+/-) *</label>
                  <input
                    type="number"
                    required
                    min={-500}
                    max={500}
                    value={pointForm.points}
                    onChange={(e) => setPointForm({ ...pointForm, points: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={pointForm.awardedDate}
                    onChange={(e) => setPointForm({ ...pointForm, awardedDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Tag Student (Optional)</label>
                <select
                  value={pointForm.studentId}
                  onChange={(e) => {
                    const stu = students.find((s) => s._id === e.target.value);
                    setPointForm((prev) => ({
                      ...prev,
                      studentId: e.target.value,
                      houseName: stu?.house || prev.houseName
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                >
                  <option value="">House-wide / Team Award</option>
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.classLabel}{s.house ? ` • ${s.house}` : ''})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Remarks</label>
                <input
                  type="text"
                  value={pointForm.remarks}
                  onChange={(e) => setPointForm({ ...pointForm, remarks: e.target.value })}
                  placeholder="Optional teacher remarks..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>

              <button
                type="submit"
                disabled={saving || currentYear?.isLocked}
                className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {currentYear?.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Award className="w-3.5 h-3.5 text-teal-300" />}
                {saving ? 'Recording...' : 'Record House Points'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleClubSubmit} className="space-y-3.5">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Club Name *</label>
                <input
                  type="text"
                  required
                  value={clubForm.name}
                  onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })}
                  placeholder="e.g. Robotics & AI Club"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Category</label>
                  <select
                    value={clubForm.category}
                    onChange={(e) => setClubForm({ ...clubForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
                  >
                    {['STEM', 'Arts & Culture', 'Sports', 'Literary', 'Social Service'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Max Seats</label>
                  <input
                    type="number"
                    min={5}
                    max={250}
                    value={clubForm.maxMembers}
                    onChange={(e) => setClubForm({ ...clubForm, maxMembers: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Schedule</label>
                  <input
                    type="text"
                    value={clubForm.schedule}
                    onChange={(e) => setClubForm({ ...clubForm, schedule: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Venue</label>
                  <input
                    type="text"
                    value={clubForm.venue}
                    onChange={(e) => setClubForm({ ...clubForm, venue: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={clubForm.description}
                  onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })}
                  placeholder="Activities & eligibility..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>

              <button
                type="submit"
                disabled={saving || currentYear?.isLocked}
                className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {currentYear?.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-teal-300" />}
                {saving ? 'Creating...' : 'Launch Club for Students'}
              </button>
            </form>
          )}
        </div>

        {/* Right Feed */}
        <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex bg-stone-100 p-1 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setFeedTab('ledger')}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                  feedTab === 'ledger' ? 'bg-white text-[#0F2A26] shadow-2xs' : 'text-stone-600'
                }`}
              >
                House Points Ledger ({pag.total})
              </button>
              <button
                type="button"
                onClick={() => setFeedTab('clubs')}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                  feedTab === 'clubs' ? 'bg-white text-[#0F2A26] shadow-2xs' : 'text-stone-600'
                }`}
              >
                School Clubs ({clubs.length})
              </button>
            </div>

            {feedTab === 'ledger' && (
              <select
                value={houseFilter}
                onChange={(e) => {
                  setHouseFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold"
              >
                <option value="All">All Houses</option>
                {leaderboard.map((h) => (
                  <option key={h.name} value={h.name}>
                    {h.name} House
                  </option>
                ))}
              </select>
            )}
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs text-stone-500">Loading houses &amp; clubs...</div>
          ) : feedTab === 'ledger' ? (
            entries.length === 0 ? (
              <div className="py-10 text-center text-xs text-stone-500">
                No house points recorded in FY {currentYear?.label} yet.
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                {entries.map((entry) => (
                  <div
                    key={entry._id}
                    className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-white border border-stone-200 font-bold text-stone-800 text-[10px]">
                          {entry.houseName}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 text-[10px] font-bold">
                          {entry.category}
                        </span>
                        <span className="text-[11px] text-stone-400">{entry.awardedDate}</span>
                      </div>
                      <p className="font-bold text-stone-900 mt-1">{entry.title}</p>
                      <p className="text-[11px] text-stone-500">
                        {entry.studentName ? `Student: ${entry.studentName} • ` : ''}
                        By {entry.awardedByName || 'Faculty'}
                        {entry.remarks ? ` • ${entry.remarks}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-xl font-extrabold tabular-nums ${
                          entry.points >= 0
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {entry.points > 0 ? `+${entry.points}` : entry.points}
                      </span>
                      {!currentYear?.isLocked && (
                        <button
                          type="button"
                          onClick={() => handleDeletePoint(entry._id)}
                          className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : clubs.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-500">
              No clubs launched yet for FY {currentYear?.label}.
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              {clubs.map((club) => (
                <div
                  key={club._id}
                  className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                        <h4 className="font-bold text-sm text-stone-900">{club.name}</h4>
                        <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 text-[10px] font-bold">
                          {club.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-1">
                        {club.schedule} &bull; {club.venue} &bull; Mentor: {club.mentorName || 'Faculty'}
                      </p>
                      {club.description && <p className="text-stone-600 mt-1">{club.description}</p>}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-1 rounded-xl bg-white border border-stone-200 font-bold text-stone-700 inline-flex items-center gap-1">
                        <Users className="w-3 h-3 text-teal-700" />
                        {(club.members || []).length} / {club.maxMembers}
                      </span>
                      {!currentYear?.isLocked && (
                        <button
                          type="button"
                          onClick={() => handleDeleteClub(club._id)}
                          className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {feedTab === 'ledger' && pag.totalPages > 1 && (
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
              <span>
                Page {pag.page} of {pag.totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!pag.hasPrev}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded-xl border border-stone-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!pag.hasNext}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1 rounded-xl border border-stone-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
