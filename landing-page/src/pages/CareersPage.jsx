import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase, Search, ArrowRight, CheckCircle2, ShieldCheck,
  Award, Clock, Sparkles, Users, RefreshCw, Video, MapPin, Calendar, ExternalLink
} from 'lucide-react';
import { careerRolesCatalog } from '../data/careerRoles';
import { useSchool } from '../context/SchoolContext';
import { fetchActivePublicOpenings } from '../services/openingsApi';
import { trackCareerApplication } from '../services/applicationsApi';

const ACCENT_BY_ROLE = Object.fromEntries(
  careerRolesCatalog.map((r) => [r.role, r.accent])
);

export const CareersPage = () => {
  const { openCareerApply } = useSchool();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [openRoles, setOpenRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);

  // Live Application & 1-to-1 Interview Tracker State
  const [trackId, setTrackId] = useState('');
  const [trackEmail, setTrackEmail] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedApp, setTrackedApp] = useState(null);

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    if (!trackId.trim() || !trackEmail.trim()) return;
    setTrackError('');
    setTrackLoading(true);
    try {
      const data = await trackCareerApplication({
        applicationId: trackId.trim(),
        email: trackEmail.trim()
      });
      setTrackedApp(data);
    } catch (err) {
      setTrackedApp(null);
      setTrackError(err.message);
    } finally {
      setTrackLoading(false);
    }
  };

  const loadOpenings = async () => {
    setLoading(true);
    try {
      const liveRows = await fetchActivePublicOpenings();
      setOpenRoles(liveRows);
      setIsFallback(false);
    } catch {
      // Fallback only if backend is unreachable
      setOpenRoles(careerRolesCatalog.slice(0, 5).map((r) => ({ ...r, isOpen: true, openingsCount: 1 })));
      setIsFallback(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOpenings();
  }, []);

  const filteredRoles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return openRoles.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.qualification.toLowerCase().includes(q) ||
        (item.highlights || []).some((h) => h.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [openRoles, category, query]);

  const totalPosts = openRoles.reduce((sum, r) => sum + (Number(r.openingsCount) || 0), 0);

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Top Hero Header */}
      <section className="relative py-16 lg:py-20 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-10 w-72 h-72 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-amber-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" /> Join Gurukul International School
            </div>
            <h1 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight leading-tight">
              Current Active <span className="text-amber-400">Openings &amp; Roles</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Showing only currently open positions approved by School Administration &amp; HR. Apply online to schedule your demo/interview.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 max-w-sm w-full space-y-4 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg font-display font-extrabold">
                  {loading ? 'Checking...' : `${openRoles.length} Active Role${openRoles.length === 1 ? '' : 's'}`}
                </div>
                <div className="text-xs text-slate-300">
                  {loading ? 'Syncing with HR Desk' : `${totalPosts} Total Open Posts`}
                </div>
              </div>
            </div>
            <button
              disabled={openRoles.length === 0}
              onClick={() => openCareerApply(openRoles[0]?.role || 'teacher')}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-600 disabled:text-slate-300 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
            >
              <span>{openRoles.length > 0 ? 'Quick Apply Now' : 'No Active Openings'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-20">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Teaching Faculty', 'Leadership', 'Operations & Support'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  category === cat
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat === 'All' ? `Open Roles (${openRoles.length})` : cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search open role, subject..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <button
              onClick={loadOpenings}
              title="Refresh Live Openings"
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </section>

      {/* Active Openings Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs font-semibold text-slate-500">
            Loading active job openings from School Admin...
          </div>
        ) : filteredRoles.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              {openRoles.length === 0
                ? 'Currently No Active Job Openings'
                : 'No matching open roles found'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {openRoles.length === 0
                ? 'All positions are currently filled. Please check back later when Administration opens new posts.'
                : 'Try clearing category filters or search with another keyword.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRoles.map((item, idx) => {
              const accentClass = ACCENT_BY_ROLE[item.role] || 'bg-indigo-50 text-indigo-800 border-indigo-200';
              const count = Number(item.openingsCount) || 1;
              return (
                <motion.div
                  key={item.role}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:shadow-xl hover:border-indigo-300 transition-all flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${accentClass}`}>
                        {item.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {item.urgent && (
                          <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-extrabold">
                            Urgent
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                          {count} {count === 1 ? 'Post Open' : 'Posts Open'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-display font-extrabold text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs font-semibold text-indigo-700 mt-1">{item.department}</p>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span><strong>Qualification:</strong> {item.qualification}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span><strong>Experience:</strong> {item.experience}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(item.highlights || []).map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium"
                        >
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => openCareerApply(item.role)}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Apply for {item.shortTitle}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}

        {isFallback && (
          <p className="mt-4 text-center text-[11px] text-amber-700 font-medium">
            Showing default open roles preview (live sync resumes automatically once backend is online).
          </p>
        )}

        {/* Candidate Application & 1-to-1 Interview Tracker */}
        <div className="mt-10 bg-white rounded-3xl border border-indigo-200/80 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold mb-2">
                <Video className="w-3.5 h-3.5" /> Already Applied? Check Status &amp; Join Interview
              </span>
              <h2 className="text-xl font-display font-extrabold text-slate-900">
                Track Application &amp; 1-to-1 Interview Schedule
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Enter your Reference ID (<code className="bg-slate-100 px-1 rounded">JOB-2026-XXXX</code>) and registered Email to view your live status, join your 1-to-1 online video call, or check your campus interview venue.
              </p>
            </div>
          </div>

          <form onSubmit={handleTrackSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input
              type="text"
              required
              value={trackId}
              onChange={(e) => setTrackId(e.target.value)}
              placeholder="Reference ID (e.g. JOB-2026-4812)"
              className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-slate-900 uppercase focus:bg-white focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="email"
              required
              value={trackEmail}
              onChange={(e) => setTrackEmail(e.target.value)}
              placeholder="Registered Email Address"
              className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={trackLoading}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{trackLoading ? 'Checking...' : 'Check Status & Interview'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {trackError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {trackError}
            </div>
          )}

          {trackedApp && (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                <div>
                  <span className="text-[11px] font-mono font-bold text-slate-500">{trackedApp.applicationId}</span>
                  <h3 className="text-base font-display font-extrabold text-slate-900">
                    {trackedApp.fullName} — {trackedApp.roleTitle}
                  </h3>
                  <p className="text-xs text-slate-500">{trackedApp.department}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold border self-start sm:self-auto ${
                  trackedApp.status === 'Approved'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : trackedApp.status === 'Rejected'
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : 'bg-indigo-100 text-indigo-800 border-indigo-200'
                }`}>
                  Status: {trackedApp.status}
                </span>
              </div>

              {trackedApp.status === 'Pending' && (
                <p className="text-xs text-slate-600">
                  Your application is under review by School Admin &amp; HR. Once your 1-to-1 online video or offline campus interview is scheduled, details will appear right here.
                </p>
              )}

              {(trackedApp.status === 'Interview Scheduled' || trackedApp.status === 'Mock Test / Evaluation') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      {trackedApp.interviewType === 'Online' ? '1-to-1 Live Online Interview' : 'Offline Campus Interview'}
                    </div>
                    <div className="text-slate-600"><strong>Slot:</strong> {trackedApp.interviewDate || 'To be confirmed'}</div>
                    <div className="text-slate-600"><strong>Format:</strong> {trackedApp.interviewMode}</div>
                    {trackedApp.interviewerRemarks && (
                      <div className="text-slate-600"><strong>Instructions:</strong> {trackedApp.interviewerRemarks}</div>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col justify-between gap-3">
                    {trackedApp.interviewType === 'Online' && trackedApp.meetingLink ? (
                      <>
                        <div className="text-slate-700">
                          <strong className="block text-slate-900">1-to-1 Video Interview Room Ready</strong>
                          Click below at your scheduled time to join live with the Principal / HR panel.
                        </div>
                        <a
                          href={trackedApp.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center justify-center gap-2"
                        >
                          <Video className="w-4 h-4" /> Join 1-to-1 Live Interview <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </>
                    ) : (
                      <div className="space-y-1">
                        <strong className="text-slate-900 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-amber-600" /> Campus Interview Venue
                        </strong>
                        <p className="text-slate-700 font-semibold">{trackedApp.interviewVenue || 'Gurukul International School, Main Campus'}</p>
                        <p className="text-[11px] text-slate-500">Please carry 1 printed CV, original academic certificates &amp; photo ID 15 minutes early.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {trackedApp.status === 'Approved' && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                  <strong className="text-emerald-900 text-sm block">Congratulations! Application Approved</strong>
                  <p className="text-emerald-800">
                    Your Employee ID is <strong>{trackedApp.issuedEmpCode}</strong> and login email is <strong>{trackedApp.issuedEmail}</strong>. Please collect/use the temporary password shared by HR to sign in and complete your profile.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Child Safety & Equal Opportunity Notice */}
        <div className="mt-10 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 space-y-0.5">
              <strong className="text-slate-900 text-sm block">Safe Campus Hiring Policy (CBSE &amp; POCSO Compliant)</strong>
              All selected candidates undergo mandatory background &amp; police verification before onboarding. Shortlisted applicants receive demo/interview confirmation directly from HR.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CareersPage;
