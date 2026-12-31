import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Sparkles,
  Trophy,
  Users
} from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';
import {
  fetchStudentHousesAndClubs,
  toggleStudentClubMembership
} from '../services/studentPortalApi';

export function StudentClubsPage() {
  const { currentYear, selectedYearId, notify: onNotify } = useStudentPortal();

  const [myHouse, setMyHouse] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [recentEntries, setRecentEntries] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);
  const [busyClubId, setBusyClubId] = useState('');

  async function loadData() {
    if (!selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchStudentHousesAndClubs({
        financialYearId: selectedYearId,
        page,
        limit: 8
      });
      const d = res.data || {};
      setMyHouse(d.myHouse || '');
      setLeaderboard(d.leaderboard || []);
      setRecentEntries(d.recentEntries || []);
      setClubs(d.clubs || []);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch (err) {
      onNotify?.(err.message || 'Failed to load clubs and house leaderboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [selectedYearId, page]);

  async function handleToggleClub(club) {
    setBusyClubId(club._id);
    try {
      const res = await toggleStudentClubMembership(club._id);
      onNotify?.(res.message || 'Updated club membership!');
      await loadData();
    } catch (err) {
      onNotify?.(err.message || 'Could not update club membership.');
    } finally {
      setBusyClubId('');
    }
  }

  return (
    <div className="space-y-6">
      {/* My House Banner + Leaderboard */}
      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-600" />
              House Championship Standings (FY {currentYear?.label})
            </h2>
            <p className="text-xs text-stone-500">
              Live house merit points awarded by faculty for academics, sports &amp; cultural events.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold">
            My House: {myHouse || 'Not Assigned'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {leaderboard.map((h, idx) => {
            const isMine = myHouse && h.name.toLowerCase() === myHouse.toLowerCase();
            return (
              <div
                key={h.name}
                className={`p-4 rounded-2xl border ${
                  isMine ? 'bg-teal-50/70 border-teal-300' : 'bg-stone-50 border-stone-200/80'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-amber-700">Rank #{idx + 1}</span>
                  {isMine && (
                    <span className="px-2 py-0.5 rounded-full bg-teal-700 text-white text-[10px] font-bold">
                      Your House
                    </span>
                  )}
                </div>
                <p className="font-display font-extrabold text-stone-900 text-sm mt-1">{h.name} House</p>
                {h.motto && <p className="text-[11px] text-stone-500">{h.motto}</p>}
                <p className="text-xl font-display font-extrabold text-teal-800 mt-2 tabular-nums">
                  {h.totalPoints} pts
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* School Clubs */}
        <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-700" />
              School Co-Curricular Clubs
            </h3>
            <span className="text-xs text-stone-500">{clubs.length} Active</span>
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs text-stone-500">Loading school clubs...</div>
          ) : clubs.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-500">
              No clubs launched for FY {currentYear?.label} yet.
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              {clubs.map((club) => {
                const isFull = club.memberCount >= club.maxMembers;
                return (
                  <div
                    key={club._id}
                    className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-stone-900">{club.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 text-[10px] font-bold">
                          {club.category}
                        </span>
                        <span className="text-[11px] text-stone-500 inline-flex items-center gap-1">
                          <Users className="w-3 h-3" /> {club.memberCount}/{club.maxMembers}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500">
                        {club.schedule} &bull; {club.venue} &bull; Mentor: {club.mentorName || 'Faculty'}
                      </p>
                      {club.description && <p className="text-stone-600">{club.description}</p>}
                    </div>

                    <button
                      type="button"
                      disabled={busyClubId === club._id || currentYear?.isLocked || (!club.isJoined && isFull)}
                      onClick={() => handleToggleClub(club)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 ${
                        club.isJoined
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                          : 'bg-[#0F2A26] hover:bg-[#163B36] text-white'
                      }`}
                    >
                      {currentYear?.isLocked ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : club.isJoined ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : null}
                      {club.isJoined ? 'Joined (Leave)' : isFull ? 'Seats Full' : 'Join Club'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent House Points Feed */}
        <div className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4">
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-teal-700" />
            Recent House Merit Points
          </h3>

          {recentEntries.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-500">
              No house merit awards logged yet.
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              {recentEntries.map((entry) => (
                <div
                  key={entry._id}
                  className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900">{entry.houseName}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-600">
                        {entry.category}
                      </span>
                    </div>
                    <p className="font-semibold text-stone-800 mt-0.5">{entry.title}</p>
                    <p className="text-[11px] text-stone-500">
                      {entry.studentName ? `${entry.studentName} • ` : ''}
                      {entry.awardedDate}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-xl font-extrabold tabular-nums shrink-0 ${
                      entry.points >= 0
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {entry.points > 0 ? `+${entry.points}` : entry.points}
                  </span>
                </div>
              ))}
            </div>
          )}

          {pag.totalPages > 1 && (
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
