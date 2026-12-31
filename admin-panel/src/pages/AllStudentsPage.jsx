import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  LayoutGrid,
  List,
  Lock,
  Search,
  ArrowRightLeft,
  Trash2,
  UserPlus,
  Users,
  X
} from 'lucide-react';
import YearEndRolloverModal from '../components/YearEndRolloverModal';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import { fetchAcademicOverview } from '../services/classesApi';
import { fetchFeeSetup } from '../services/feeSetupApi';
import {
  deleteStudentEnrollment,
  fetchStudents,
  updateStudent
} from '../services/studentsApi';

const houseColors = {
  Ashoka: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Tagore: 'bg-amber-50 text-amber-800 border-amber-200',
  Raman: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Shivaji: 'bg-rose-50 text-rose-700 border-rose-200'
};

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'ST';
}

export function AllStudentsPage({ onSelectStudent }) {
  const navigate = useNavigate();
  const { showAlert, confirmAction } = useAlertConfirm();
  const { selectedYear, selectedYearId } = useFinancialYear();

  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, feePaidCount: 0, feePendingCount: 0 });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false
  });
  const [loading, setLoading] = useState(false);

  const [classes, setClasses] = useState([]);
  const [houseOptions, setHouseOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState(['General']);
  const [transportSlabs, setTransportSlabs] = useState([]);

  // Filters & view mode
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [houseFilter, setHouseFilter] = useState('All');
  const [feeFilter, setFeeFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [studentViewMode, setStudentViewMode] = useState('table');

  // Edit & Rollover modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [rolloverModalOpen, setRolloverModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    fetchAcademicOverview()
      .then((data) => {
        setClasses(data.classes || []);
        setHouseOptions((data.houses || []).map((h) => h.name));
        if (data.categories?.length) setCategoryOptions(data.categories);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedYearId) return;
    fetchFeeSetup(selectedYearId)
      .then((res) => setTransportSlabs(res.data?.config?.transportSlabs || []))
      .catch(() => setTransportSlabs([]));
  }, [selectedYearId]);

  async function loadStudents() {
    if (!selectedYearId) {
      setStudents([]);
      setStats({ total: 0, feePaidCount: 0, feePendingCount: 0 });
      return;
    }
    setLoading(true);
    try {
      const res = await fetchStudents({
        financialYearId: selectedYearId,
        page,
        limit: 10,
        search: appliedSearch,
        classId: classFilter,
        sectionName: sectionFilter,
        house: houseFilter,
        feeStatus: feeFilter
      });
      setStudents(res.data || []);
      setPagination(
        res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
      );
      setStats(res.stats || { total: 0, feePaidCount: 0, feePendingCount: 0 });
    } catch (err) {
      showAlert(err.message || 'Failed to load students directory', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setAppliedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    loadStudents();
  }, [selectedYearId, page, appliedSearch, classFilter, sectionFilter, houseFilter, feeFilter]);

  const selectedFilterClass = classes.find((c) => c._id === classFilter);
  const availableSections = selectedFilterClass?.sections?.length
    ? selectedFilterClass.sections.map((s) => s.name)
    : Array.from(new Set(classes.flatMap((c) => (c.sections || []).map((s) => s.name)))).sort();

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchTerm.trim());
  }

  function openEditModal(stu) {
    setEditingStudent(stu);
    setEditForm({
      name: stu.name || '',
      gender: stu.gender || 'Male',
      dob: stu.dob || '',
      bloodGroup: stu.bloodGroup || '',
      apaarId: stu.apaarId || '',
      house: stu.house || '',
      category: stu.category || 'General',
      guardianName: stu.guardianName || '',
      phone: stu.phone || '',
      email: stu.email || '',
      address: stu.address || '',
      transportMode: stu.transportMode || 'Self Drop',
      transportSlabName: stu.transportSlabName || '',
      classId: stu.classId || '',
      sectionName: stu.sectionName || 'A',
      rollNo: stu.rollNo || 1,
      feeStatus: stu.feeStatus || 'Pending'
    });
    setEditModalOpen(true);
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingStudent || !selectedYearId) return;

    setSavingEdit(true);
    try {
      await updateStudent(editingStudent._id, {
        financialYearId: selectedYearId,
        ...editForm,
        transportSlabName: editForm.transportMode === 'Self Drop' ? '' : editForm.transportSlabName,
        rollNo: Number(editForm.rollNo) || 1
      });
      showAlert(`Updated ${editForm.name}.`, 'success');
      setEditModalOpen(false);
      await loadStudents();
    } catch (err) {
      showAlert(err.message || 'Could not update student', 'error');
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(stu) {
    const ok = await confirmAction({
      title: `Remove ${stu.name}?`,
      message: `Remove ${stu.name} (${stu.admissionNo}) from FY ${selectedYear?.label}?`,
      confirmText: 'Remove',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await deleteStudentEnrollment(stu._id, selectedYearId);
      showAlert(`Removed ${stu.name} from FY ${selectedYear?.label}.`, 'success');
      await loadStudents();
    } catch (err) {
      showAlert(err.message || 'Failed to delete student', 'error');
    }
  }

  if (!selectedYear) {
    return (
      <div className="bento-card p-10 rounded-[26px] text-center space-y-3">
        <CalendarDays className="w-8 h-8 text-amber-500 mx-auto" />
        <h2 className="text-base font-display font-extrabold text-stone-900">No Financial Year Selected</h2>
        <p className="text-xs text-stone-500">Create a Financial Year first in `/calendar` to manage student enrollments.</p>
        <button
          type="button"
          onClick={() => navigate('/calendar')}
          className="px-4 py-2 rounded-xl bg-[#0F2A26] text-white text-xs font-bold cursor-pointer"
        >
          Go to Calendar &amp; Setup FY &rarr;
        </button>
      </div>
    );
  }

  const editModalClass = classes.find((c) => c._id === editForm.classId);

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="bento-card p-5 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
              Enrolled (FY {selectedYear.label})
            </p>
            <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">{stats.total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-5 rounded-[22px]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Fee Cleared (Paid)</p>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{stats.feePaidCount}</p>
        </div>

        <div className="bento-card p-5 rounded-[22px]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Fee Pending / Partial</p>
          <p className="text-2xl font-display font-extrabold text-amber-700 mt-1">{stats.feePendingCount}</p>
        </div>
      </div>

      {/* Directory Card */}
      <div className="bento-card p-6 rounded-[26px] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-display font-extrabold text-stone-900">
                All Students Directory ({pagination.total})
              </h2>
              {selectedYear.isLocked && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500">
              FY {selectedYear.label} enrollments — search by name, admission no., guardian or phone.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRolloverModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Promote / FY Rollover
            </button>
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name, ID, parent..."
                className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs w-48 sm:w-56 focus:outline-none focus:bg-white focus:border-teal-500"
              />
            </form>

            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setSectionFilter('All');
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold"
            >
              <option value="All">All Classes</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={sectionFilter}
              onChange={(e) => {
                setSectionFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold"
            >
              <option value="All">All Sections</option>
              {availableSections.map((sec) => (
                <option key={sec} value={sec}>
                  Sec {sec}
                </option>
              ))}
            </select>

            <select
              value={houseFilter}
              onChange={(e) => {
                setHouseFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold"
            >
              <option value="All">All Houses</option>
              {houseOptions.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>

            <div className="flex bg-stone-100 p-1 rounded-xl">
              {['All', 'Pending', 'Partial', 'Paid'].map((f) => (
                <button
                  type="button"
                  key={f}
                  onClick={() => {
                    setFeeFilter(f);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    feeFilter === f ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="flex bg-stone-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setStudentViewMode('table')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  studentViewMode === 'table' ? 'bg-white text-teal-700 shadow-2xs' : 'text-stone-500'
                }`}
                title="Table View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setStudentViewMode('grid')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  studentViewMode === 'grid' ? 'bg-white text-teal-700 shadow-2xs' : 'text-stone-500'
                }`}
                title="Card Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate('/new-admission')}
              className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-teal-300" /> Admit Student
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-stone-500">Loading students for FY {selectedYear.label}...</div>
        ) : students.length === 0 ? (
          <div className="py-12 text-center space-y-2 border border-dashed border-stone-200 rounded-2xl">
            <Users className="w-8 h-8 text-stone-300 mx-auto" />
            <p className="text-sm font-bold text-stone-700">No students enrolled in FY {selectedYear.label} yet</p>
            <p className="text-xs text-stone-500">
              Click <strong>Admit Student</strong> to add students for this session.
            </p>
          </div>
        ) : studentViewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-stone-50 text-stone-500 border-y border-stone-200/80 uppercase text-[11px]">
                  <th className="py-3 px-4">Scholar &amp; Guardian</th>
                  <th className="py-3 px-4">Class &amp; Roll</th>
                  <th className="py-3 px-4">House &amp; Quota</th>
                  <th className="py-3 px-4">Transport</th>
                  <th className="py-3 px-4">Fee Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {students.map((stu) => (
                  <tr key={stu._id} className="hover:bg-teal-50/30 transition-colors">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-teal-50 border border-teal-200 text-teal-800 font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(stu.name)}
                      </div>
                      <div>
                        <div className="font-bold text-stone-900">{stu.name}</div>
                        <div className="text-[11px] text-stone-500">
                          {stu.admissionNo} • {stu.guardianName} ({stu.phone})
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-stone-800">
                      {stu.className}-{stu.sectionName}{' '}
                      <span className="text-stone-400">#{stu.rollNo}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap items-center gap-1">
                        {stu.house && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              houseColors[stu.house] || 'bg-stone-100 text-stone-700 border-stone-200'
                            }`}
                          >
                            {stu.house}
                          </span>
                        )}
                        <span className="text-[11px] text-stone-500">{stu.category}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-stone-600">
                      {stu.transportMode}
                      {stu.transportSlabName ? (
                        <span className="block text-[10px] text-teal-700 font-semibold">{stu.transportSlabName}</span>
                      ) : null}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          stu.feeStatus === 'Paid'
                            ? 'bg-teal-50 text-teal-700 border-teal-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {stu.feeStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectStudent?.(stu)}
                          className="px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-[#0F2A26] text-teal-800 hover:text-white font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        {!selectedYear.isLocked && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(stu)}
                              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                              title="Edit Student"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(stu)}
                              className="p-1.5 rounded-lg text-stone-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Remove Student"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((stu) => (
              <motion.div
                key={stu._id}
                whileHover={{ y: -3 }}
                className="p-5 rounded-2xl border border-stone-200/80 bg-stone-50/50 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 font-bold text-sm flex items-center justify-center shrink-0">
                      {getInitials(stu.name)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-stone-900">{stu.name}</h4>
                      <p className="text-[11px] text-stone-500">
                        {stu.admissionNo} • {stu.className}-{stu.sectionName} #{stu.rollNo}
                      </p>
                    </div>
                  </div>
                  {stu.house && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        houseColors[stu.house] || 'bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      {stu.house}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs pt-3 border-t border-stone-200/70">
                  <span className="text-stone-600">
                    Fee: <strong className="text-stone-900">{stu.feeStatus}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectStudent?.(stu)}
                    className="text-teal-700 font-semibold hover:underline cursor-pointer"
                  >
                    Open 360° Dossier &rarr;
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Server-Side Pagination Footer */}
        {students.length > 0 && (
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!pagination.hasPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={!pagination.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Student Modal */}
      {editModalOpen && editingStudent && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-2xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                Edit {editingStudent.name} ({editingStudent.admissionNo})
              </h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Guardian Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.guardianName}
                    onChange={(e) => setEditForm({ ...editForm, guardianName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Class</label>
                  <select
                    value={editForm.classId}
                    onChange={(e) => {
                      const nextCls = classes.find((c) => c._id === e.target.value);
                      setEditForm({
                        ...editForm,
                        classId: e.target.value,
                        sectionName: nextCls?.sections?.[0]?.name || 'A'
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
                  >
                    {classes.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Section</label>
                  <select
                    value={editForm.sectionName}
                    onChange={(e) => setEditForm({ ...editForm, sectionName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
                  >
                    {(editModalClass?.sections || []).map((s) => (
                      <option key={s.name} value={s.name}>
                        Section {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Roll No.</label>
                  <input
                    type="number"
                    min={1}
                    value={editForm.rollNo}
                    onChange={(e) => setEditForm({ ...editForm, rollNo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">House</label>
                  <select
                    value={editForm.house}
                    onChange={(e) => setEditForm({ ...editForm, house: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="">-- Unassigned --</option>
                    {houseOptions.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Category</label>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
                  >
                    {categoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Transport / Boarding</label>
                  <select
                    value={editForm.transportMode}
                    onChange={(e) =>
                      setEditForm({ ...editForm, transportMode: e.target.value, transportSlabName: '' })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="Self Drop">Self Drop</option>
                    <option value="School Bus">School Bus</option>
                    <option value="Hostel">Hostel</option>
                  </select>
                </div>
                {editForm.transportMode !== 'Self Drop' && (
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">
                      {editForm.transportMode === 'Hostel' ? 'Hostel Fee Slab' : 'Bus Route / Zone'}
                    </label>
                    <select
                      value={editForm.transportSlabName}
                      onChange={(e) => setEditForm({ ...editForm, transportSlabName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
                    >
                      <option value="">-- Select Slab --</option>
                      {transportSlabs
                        .filter((ts) => ts.type === editForm.transportMode)
                        .map((ts) => (
                          <option key={ts.name} value={ts.name}>
                            {ts.name} (₹{Number(ts.annualFee || 0).toLocaleString('en-IN')}/yr)
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold disabled:opacity-50 cursor-pointer"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <YearEndRolloverModal
        open={rolloverModalOpen}
        onClose={() => setRolloverModalOpen(false)}
        initialTab="promote"
        onCompleted={loadStudents}
      />
    </div>
  );
}
