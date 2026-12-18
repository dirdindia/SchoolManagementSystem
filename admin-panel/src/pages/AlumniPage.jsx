import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Edit3,
  GraduationCap,
  Info,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { createAlumni, deleteAlumni, fetchAlumni, updateAlumni } from '../services/alumniApi';

const STREAM_OPTIONS = ['Science', 'Commerce', 'Humanities', 'General'];

const EMPTY_FORM = {
  name: '',
  batchYear: String(new Date().getFullYear()),
  stream: 'Science',
  admissionNo: '',
  currentRole: '',
  companyOrCollege: '',
  phone: '',
  email: '',
  city: '',
  mentorTrack: '',
  isAvailableMentor: false,
  isVerified: true
};

export function AlumniPage() {
  const { showAlert, confirmAction } = useAlertConfirm();

  const [alumni, setAlumni] = useState([]);
  const [stats, setStats] = useState({ total: 0, mentorsCount: 0, batches: [] });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [mentorOnly, setMentorOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadAlumni(customFilters) {
    const active = customFilters || { search, batchYear: batchFilter, mentorOnly };
    setLoading(true);
    try {
      const res = await fetchAlumni(active);
      setAlumni(res.data || []);
      setStats(res.stats || { total: 0, mentorsCount: 0, batches: [] });
    } catch (err) {
      showAlert(err.message || 'Failed to load alumni directory', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlumni({ search: '', batchYear: '', mentorOnly: false });
  }, []);

  function openCreateModal() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      name: item.name || '',
      batchYear: item.batchYear || '',
      stream: item.stream || 'Science',
      admissionNo: item.admissionNo || '',
      currentRole: item.currentRole || '',
      companyOrCollege: item.companyOrCollege || '',
      phone: item.phone || '',
      email: item.email || '',
      city: item.city || '',
      mentorTrack: item.mentorTrack || '',
      isAvailableMentor: Boolean(item.isAvailableMentor),
      isVerified: item.isVerified !== false
    });
    setModalOpen(true);
  }

  function buildPayload(source) {
    return {
      name: source.name.trim(),
      batchYear: source.batchYear.trim(),
      stream: source.stream,
      admissionNo: source.admissionNo.trim(),
      currentRole: source.currentRole.trim(),
      companyOrCollege: source.companyOrCollege.trim(),
      phone: source.phone.trim(),
      email: source.email.trim(),
      city: source.city.trim(),
      mentorTrack: source.mentorTrack.trim(),
      isAvailableMentor: Boolean(source.isAvailableMentor),
      isVerified: Boolean(source.isVerified)
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      showAlert('Student / Alumni name is required.', 'warning');
      return;
    }
    if (!/^\d{4}$/.test(form.batchYear.trim())) {
      showAlert('Batch year must be a valid 4-digit year (e.g. 2024).', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload(form);
      if (editingItem) {
        await updateAlumni(editingItem._id, payload);
        showAlert('Alumni record updated successfully.', 'success');
      } else {
        await createAlumni(payload);
        showAlert('Alumni record added successfully.', 'success');
      }
      setModalOpen(false);
      await loadAlumni();
    } catch (err) {
      showAlert(err.message || 'Could not save alumni record', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleMentor(item) {
    try {
      await updateAlumni(item._id, {
        ...buildPayload({
          name: item.name || '',
          batchYear: item.batchYear || '',
          stream: item.stream || 'Science',
          admissionNo: item.admissionNo || '',
          currentRole: item.currentRole || '',
          companyOrCollege: item.companyOrCollege || '',
          phone: item.phone || '',
          email: item.email || '',
          city: item.city || '',
          mentorTrack: item.mentorTrack || '',
          isAvailableMentor: !item.isAvailableMentor,
          isVerified: item.isVerified !== false
        })
      });
      await loadAlumni();
    } catch (err) {
      showAlert(err.message || 'Failed to update mentor status', 'Error', 'error');
    }
  }

  async function handleDelete(item) {
    const confirmed = await confirmAction({
      title: 'Delete Alumni Record',
      message: `Remove ${item.name} (Batch ${item.batchYear}) from Alumni Directory?`,
      confirmText: 'Remove',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!confirmed) return;

    try {
      await deleteAlumni(item._id);
      showAlert('Alumni record removed.', 'success');
      await loadAlumni();
    } catch (err) {
      showAlert(err.message || 'Failed to delete alumni record', 'error');
    }
  }

  function handleApplyFilter(e) {
    e.preventDefault();
    loadAlumni({ search, batchYear: batchFilter, mentorOnly });
  }

  function handleResetFilters() {
    setSearch('');
    setBatchFilter('');
    setMentorOnly(false);
    loadAlumni({ search: '', batchYear: '', mentorOnly: false });
  }

  return (
    <div className="space-y-5">
      {/* Header & Primary Action */}
      <div className="bento-card p-6 rounded-[26px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-display font-extrabold text-stone-900">
              Verified Alumni Directory & Mentorship Cell
            </h2>
          </div>
          <p className="text-xs text-stone-500">
            Permanent global directory of Class 12 passout students — batch-wise careers, higher studies, and mentorship availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Passout Alumni
        </button>
      </div>

      {/* How Data Enters Note */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
        <p className="text-xs text-amber-900 leading-relaxed">
          <span className="font-bold">12th Passout Data Flow:</span> Purane batches (jo software start hone se pehle passout hue) ka record yahan manually{' '}
          <span className="font-semibold">Add Passout Alumni</span> se add karein. Jab Student Management module banega, toh Class 12 passout students Year-End Rollover ke time automatically yahan transfer honge (`studentId` link already model me ready hai).
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bento-card p-5 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Total Alumni</p>
            <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">{stats.total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-5 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Active Mentors</p>
            <p className="text-2xl font-display font-extrabold text-emerald-700 mt-1">{stats.mentorsCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-5 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Passout Batches</p>
            <p className="text-2xl font-display font-extrabold text-amber-700 mt-1">{(stats.batches || []).length}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <form onSubmit={handleApplyFilter} className="bento-card p-4 rounded-[22px] flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, alumni code, role, company, or city..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400 bg-white"
          />
        </div>

        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white text-stone-700 focus:outline-none"
        >
          <option value="">All Batches</option>
          {(stats.batches || []).map((yr) => (
            <option key={yr} value={yr}>
              Batch {yr}
            </option>
          ))}
        </select>

        <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs text-stone-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={mentorOnly}
            onChange={(e) => setMentorOnly(e.target.checked)}
            className="rounded accent-stone-900"
          />
          Mentors Only
        </label>

        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition cursor-pointer"
        >
          Filter
        </button>

        {(search || batchFilter || mentorOnly) && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
          >
            Reset
          </button>
        )}
      </form>

      {/* Directory List / Empty State */}
      <div className="bento-card p-5 rounded-[26px]">
        {loading ? (
          <div className="py-12 text-center text-xs text-stone-500">Loading alumni directory...</div>
        ) : alumni.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <GraduationCap className="w-8 h-8 text-stone-300 mx-auto" />
            <p className="text-sm font-bold text-stone-700">No alumni records found</p>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Click <span className="font-semibold text-stone-800">Add Passout Alumni</span> to record Class 12 passout students and build your school&apos;s permanent alumni & mentorship network.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {alumni.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-stone-200 bg-white p-4 flex flex-col justify-between gap-3 hover:border-stone-300 transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        {item.alumniCode} • Batch {item.batchYear}
                      </span>
                      <h3 className="text-sm font-extrabold text-stone-900 mt-0.5">{item.name}</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-700">
                      {item.stream}
                    </span>
                  </div>

                  {(item.currentRole || item.companyOrCollege) && (
                    <div className="text-xs text-stone-700 space-y-1">
                      {item.currentRole && (
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span className="font-semibold">{item.currentRole}</span>
                        </div>
                      )}
                      {item.companyOrCollege && (
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>{item.companyOrCollege}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-stone-500">
                    {item.city && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {item.city}
                      </span>
                    )}
                    {item.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {item.phone}
                      </span>
                    )}
                    {item.email && (
                      <span className="inline-flex items-center gap-1 truncate max-w-full">
                        <Mail className="w-3 h-3 shrink-0" /> {item.email}
                      </span>
                    )}
                  </div>

                  {item.mentorTrack && (
                    <div className="text-[11px] text-stone-600 bg-stone-50 rounded-xl px-2.5 py-1.5 border border-stone-100">
                      <span className="font-semibold">Mentorship Track:</span> {item.mentorTrack}
                    </div>
                  )}
                </div>

                <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleMentor(item)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      item.isAvailableMentor
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {item.isAvailableMentor ? 'Mentor Active' : 'Mark as Mentor'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                      title="Edit Alumni"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded-lg text-stone-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Delete Alumni"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-2xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                {editingItem ? 'Update Alumni Record' : 'Add Passout Alumni (Class 12)'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Aarav Verma"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">Batch Year *</label>
                    <input
                      type="text"
                      required
                      maxLength={4}
                      value={form.batchYear}
                      onChange={(e) => setForm({ ...form, batchYear: e.target.value })}
                      placeholder="2024"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">Stream</label>
                    <select
                      value={form.stream}
                      onChange={(e) => setForm({ ...form, stream: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none"
                    >
                      {STREAM_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Admission No (Optional)</label>
                  <input
                    type="text"
                    value={form.admissionNo}
                    onChange={(e) => setForm({ ...form, admissionNo: e.target.value })}
                    placeholder="e.g. ADM-2019-042"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Bengaluru"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Current Role / Degree</label>
                  <input
                    type="text"
                    value={form.currentRole}
                    onChange={(e) => setForm({ ...form, currentRole: e.target.value })}
                    placeholder="e.g. Software Engineer / B.Tech CSE"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Company / College</label>
                  <input
                    type="text"
                    value={form.companyOrCollege}
                    onChange={(e) => setForm({ ...form, companyOrCollege: e.target.value })}
                    placeholder="e.g. IIT Delhi / Infosys"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="e.g. alumni@example.com"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Mentorship Track / Guidance Area
                </label>
                <input
                  type="text"
                  value={form.mentorTrack}
                  onChange={(e) => setForm({ ...form, mentorTrack: e.target.value })}
                  placeholder="e.g. JEE Prep, Medical Counselling, Career in Tech"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAvailableMentor}
                    onChange={(e) => setForm({ ...form, isAvailableMentor: e.target.checked })}
                    className="rounded accent-stone-900"
                  />
                  Available for Student Mentorship
                </label>

                <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isVerified}
                    onChange={(e) => setForm({ ...form, isVerified: e.target.checked })}
                    className="rounded accent-stone-900"
                  />
                  Verified School Record
                </label>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Alumni'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
