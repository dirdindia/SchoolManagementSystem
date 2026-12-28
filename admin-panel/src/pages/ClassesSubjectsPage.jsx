import React, { useEffect, useState } from 'react';
import {
  Plus, Pencil, Trash2, Layers, BookOpen, Flag, X, Check, Save, UserCheck, CalendarDays
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { ClassAllocationTab } from '../components/ClassAllocationTab';
import { TimetableTab } from '../components/TimetableTab';
import {
  fetchAcademicOverview,
  createSchoolClass,
  updateSchoolClass,
  deleteSchoolClass,
  createSubject,
  updateSubject,
  deleteSubject,
  updateAcademicMeta
} from '../services/classesApi';

const WINGS = ['Pre-Primary', 'Primary', 'Middle', 'Secondary', 'Senior Secondary'];
const HOUSE_COLORS = ['Indigo', 'Amber', 'Emerald', 'Rose', 'Sky', 'Purple'];

const emptyClassForm = {
  name: '',
  code: '',
  wing: 'Primary',
  order: 0,
  streamsText: '',
  subjects: [],
  sections: [{ name: 'A', capacity: 40, strength: 0, roomNo: '' }]
};

const emptySubjectForm = {
  code: '',
  name: '',
  type: 'Compulsory',
  periodsPerWeek: 5,
  practicalInfo: '',
  classIds: []
};

export function ClassesSubjectsPage() {
  const { showAlert, confirmAction } = useAlertConfirm();

  const [tab, setTab] = useState('wings');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [wingFilter, setWingFilter] = useState('All');

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [wingSummary, setWingSummary] = useState([]);
  const [stats, setStats] = useState({
    totalClasses: 0,
    totalSections: 0,
    totalSubjects: 0,
    totalStrength: 0,
    totalCapacity: 0
  });

  // Houses, Categories & Campus Schedule state
  const [houses, setHouses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [roomsSummary, setRoomsSummary] = useState('');
  const [scheduleSummary, setScheduleSummary] = useState('');
  const [newHouse, setNewHouse] = useState({ name: '', color: 'Indigo', motto: '' });
  const [newCategory, setNewCategory] = useState('');

  // Modal state for Add / Edit Class
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClassId, setEditingClassId] = useState(null);
  const [classForm, setClassForm] = useState(emptyClassForm);

  // Modal state for Add / Edit Subject
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState(null);
  const [subjectForm, setSubjectForm] = useState(emptySubjectForm);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await fetchAcademicOverview();
      setClasses(data.classes || []);
      setSubjects(data.subjects || []);
      setWingSummary(data.wingSummary || []);
      setStats(data.stats || {});
      setHouses(data.houses || []);
      setCategories(data.categories || []);
      setRoomsSummary(data.roomsSummary || '');
      setScheduleSummary(data.scheduleSummary || '');
    } catch (err) {
      showAlert(err.message || 'Failed to load academic structure.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- Class Modal Handlers ---
  const openAddClass = () => {
    setEditingClassId(null);
    setClassForm({ ...emptyClassForm, order: classes.length, subjects: [] });
    setClassModalOpen(true);
  };

  const openEditClass = (cls) => {
    setEditingClassId(cls._id);
    setClassForm({
      name: cls.name,
      code: cls.code,
      wing: cls.wing,
      order: cls.order ?? 0,
      streamsText: (cls.streams || []).join(', '),
      subjects: (cls.subjects || []).map((s) => (typeof s === 'string' ? s : s._id)),
      sections: (cls.sections || []).map((s) => ({
        name: s.name,
        capacity: s.capacity ?? 40,
        strength: s.strength ?? 0,
        roomNo: s.roomNo || ''
      }))
    });
    setClassModalOpen(true);
  };

  const toggleClassSubject = (subjectId) => {
    setClassForm((prev) => {
      const exists = prev.subjects.includes(subjectId);
      return {
        ...prev,
        subjects: exists
          ? prev.subjects.filter((id) => id !== subjectId)
          : [...prev.subjects, subjectId]
      };
    });
  };

  const handleSectionChange = (idx, field, value) => {
    setClassForm((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => (i === idx ? { ...sec, [field]: value } : sec))
    }));
  };

  const addSectionRow = () => {
    const nextLetter = String.fromCharCode(65 + classForm.sections.length);
    setClassForm((prev) => ({
      ...prev,
      sections: [...prev.sections, { name: nextLetter, capacity: 40, strength: 0, roomNo: '' }]
    }));
  };

  const removeSectionRow = (idx) => {
    if (classForm.sections.length <= 1) {
      showAlert('At least 1 section is required for a class.', 'warning');
      return;
    }
    setClassForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx)
    }));
  };

  const handleSaveClass = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: classForm.name.trim(),
        code: classForm.code.trim().toUpperCase(),
        wing: classForm.wing,
        order: Number(classForm.order) || 0,
        streams: classForm.streamsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        subjects: classForm.subjects,
        sections: classForm.sections.map((s) => ({
          name: s.name.trim().toUpperCase(),
          capacity: Number(s.capacity) || 40,
          strength: Number(s.strength) || 0,
          roomNo: s.roomNo.trim()
        }))
      };

      const res = editingClassId
        ? await updateSchoolClass(editingClassId, payload)
        : await createSchoolClass(payload);

      showAlert(res.message || 'Class saved!', 'success');
      setClassModalOpen(false);
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Could not save class.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClass = async (cls) => {
    const ok = await confirmAction({
      title: `Delete ${cls.name}?`,
      message: `Remove ${cls.name} (${cls.sections?.length || 0} sections) from school master configuration?`,
      confirmText: 'Delete Class',
      cancelText: 'Cancel'
    });
    if (!ok) return;

    try {
      const res = await deleteSchoolClass(cls._id);
      showAlert(res.message || 'Class deleted.', 'success');
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Delete failed.', 'error');
    }
  };

  // --- Subject Modal Handlers ---
  const openAddSubject = () => {
    setEditingSubjectId(null);
    setSubjectForm({ ...emptySubjectForm, classIds: [] });
    setSubjectModalOpen(true);
  };

  const openEditSubject = (sub) => {
    const assignedClassIds = classes
      .filter((cls) => (cls.subjects || []).some((s) => (typeof s === 'string' ? s : s._id) === sub._id))
      .map((cls) => cls._id);

    setEditingSubjectId(sub._id);
    setSubjectForm({
      code: sub.code,
      name: sub.name,
      type: sub.type || 'Compulsory',
      periodsPerWeek: sub.periodsPerWeek || 5,
      practicalInfo: sub.practicalInfo || '',
      classIds: assignedClassIds
    });
    setSubjectModalOpen(true);
  };

  const toggleSubjectClass = (classId) => {
    setSubjectForm((prev) => {
      const exists = prev.classIds.includes(classId);
      return {
        ...prev,
        classIds: exists
          ? prev.classIds.filter((id) => id !== classId)
          : [...prev.classIds, classId]
      };
    });
  };

  const selectWingClassesForSubject = (wingName) => {
    const wingIds = classes.filter((c) => c.wing === wingName).map((c) => c._id);
    setSubjectForm((prev) => ({
      ...prev,
      classIds: Array.from(new Set([...prev.classIds, ...wingIds]))
    }));
  };

  const handleSaveSubject = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const selectedCount = classes.filter((c) => subjectForm.classIds.includes(c._id)).length;
      const payload = {
        code: subjectForm.code.trim().toUpperCase(),
        name: subjectForm.name.trim(),
        wing: selectedCount > 0 ? `${selectedCount} Classes` : 'Unassigned',
        type: subjectForm.type,
        periodsPerWeek: Number(subjectForm.periodsPerWeek) || 5,
        practicalInfo: subjectForm.practicalInfo.trim(),
        classIds: subjectForm.classIds
      };

      const res = editingSubjectId
        ? await updateSubject(editingSubjectId, payload)
        : await createSubject(payload);

      showAlert(res.message || 'Subject saved!', 'success');
      setSubjectModalOpen(false);
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Could not save subject.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubject = async (sub) => {
    const ok = await confirmAction({
      title: `Delete ${sub.name}?`,
      message: `Remove ${sub.code} from the school curriculum list?`,
      confirmText: 'Delete Subject',
      cancelText: 'Cancel'
    });
    if (!ok) return;

    try {
      const res = await deleteSubject(sub._id);
      showAlert(res.message || 'Subject removed.', 'success');
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Could not delete subject.', 'error');
    }
  };

  // --- Houses & Categories Handlers ---
  const handleAddHouse = () => {
    if (!newHouse.name.trim()) return;
    setHouses((prev) => [...prev, { ...newHouse, name: newHouse.name.trim() }]);
    setNewHouse({ name: '', color: 'Indigo', motto: '' });
  };

  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) return;
    setCategories((prev) => [...prev, newCategory.trim()]);
    setNewCategory('');
  };

  const handleSaveMeta = async () => {
    try {
      setSaving(true);
      const res = await updateAcademicMeta({
        houses,
        categories,
        roomsSummary,
        scheduleSummary
      });
      showAlert(res.message || 'Houses & settings updated!', 'success');
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Failed to save metadata.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredClasses = wingFilter === 'All'
    ? classes
    : classes.filter((c) => c.wing === wingFilter);

  const getAssignedClassesForSubject = (subjectId) =>
    classes.filter((cls) =>
      (cls.subjects || []).some((s) => (typeof s === 'string' ? s : s._id) === subjectId)
    );

  return (
    <div className="space-y-5">
      {/* Live Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Active Classes</span>
          <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">{stats.totalClasses || 0}</p>
        </div>
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Total Sections</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{stats.totalSections || 0}</p>
        </div>
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Enrolled / Capacity</span>
          <p className="text-2xl font-display font-extrabold text-stone-900 mt-1 tabular-nums">
            {stats.totalStrength || 0} <span className="text-sm font-semibold text-stone-400">/ {stats.totalCapacity || 0}</span>
          </p>
        </div>
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Subjects & Houses</span>
          <p className="text-2xl font-display font-extrabold text-orange-600 mt-1">
            {stats.totalSubjects || 0} <span className="text-sm font-semibold text-stone-400">• {houses.length} Houses</span>
          </p>
        </div>
      </div>

      {/* Main Bento Card */}
      <div className="bento-card p-6 rounded-[26px] space-y-5">
        {/* Clean Page Header + Dedicated 1-Row Tab Bar */}
        <div className="space-y-4 border-b border-stone-100 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-display font-extrabold text-stone-900">
                Global Master: Classes, Subjects & Houses
              </h2>
              <p className="text-xs text-stone-500">
                Synced live with Admission Forms, Student Directory & Landing Page
              </p>
            </div>

            {tab === 'wings' && (
              <button
                onClick={openAddClass}
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 self-start sm:self-auto whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" /> Add Class
              </button>
            )}
            {tab === 'subjects' && (
              <button
                onClick={openAddSubject}
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 self-start sm:self-auto whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" /> Add Subject
              </button>
            )}
          </div>

          {/* Dedicated 1-Row 5-Tab Switcher */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 bg-stone-100/90 p-1.5 rounded-2xl border border-stone-200/70">
            {[
              { id: 'wings', label: 'Classes & Sections', icon: Layers },
              { id: 'subjects', label: 'Subjects', icon: BookOpen },
              { id: 'allocations', label: 'Teachers (FY)', icon: UserCheck },
              { id: 'timetable', label: 'Timetable (FY)', icon: CalendarDays },
              { id: 'houses', label: 'Houses & Schedule', icon: Flag }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#0F2A26] text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-950 hover:bg-white/60'
                }`}
              >
                <t.icon className={`w-3.5 h-3.5 ${tab === t.id ? 'text-teal-300' : 'text-stone-400'}`} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs font-semibold text-stone-500">
            Loading school master data...
          </div>
        ) : (
          <>
            {/* TAB: FY TEACHER ALLOCATIONS */}
            {tab === 'allocations' && (
              <ClassAllocationTab classes={classes} subjects={subjects} />
            )}

            {/* TAB: FY WEEKLY TIMETABLE */}
            {tab === 'timetable' && (
              <TimetableTab classes={classes} />
            )}

            {/* TAB 1: WINGS & CLASSES */}
            {tab === 'wings' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                  <button
                    type="button"
                    onClick={() => setWingFilter('All')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      wingFilter === 'All'
                        ? 'bg-teal-50 border-teal-500 ring-2 ring-teal-500/15'
                        : 'bg-stone-50 border-stone-200/80 hover:border-teal-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-stone-900">All Wings</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      {stats.totalClasses || 0} Classes • {stats.totalSections || 0} Sections
                    </p>
                    <p className="text-[11px] font-bold text-teal-800 mt-3 tabular-nums">
                      Cap: {stats.totalCapacity || 0} Seats
                    </p>
                  </button>

                  {wingSummary.map((w) => (
                    <button
                      key={w.wing}
                      type="button"
                      onClick={() => setWingFilter(wingFilter === w.wing ? 'All' : w.wing)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        wingFilter === w.wing
                          ? 'bg-teal-50 border-teal-500 ring-2 ring-teal-500/15'
                          : 'bg-stone-50 border-stone-200/80 hover:border-teal-300'
                      }`}
                    >
                      <p className="text-xs font-bold text-stone-900 truncate">{w.wing}</p>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {w.classCount} Classes • {w.sectionCount} Sections
                      </p>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                        <div className="h-full bg-teal-600 rounded-full" style={{ width: `${w.pct}%` }} />
                      </div>
                      <p className="text-[11px] font-bold text-teal-800 mt-1 tabular-nums">
                        {w.strength} / {w.capacity} ({w.pct}%)
                      </p>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredClasses.map((cls) => {
                    const clsStrength = (cls.sections || []).reduce((s, x) => s + (x.strength || 0), 0);
                    const clsCapacity = (cls.sections || []).reduce((s, x) => s + (x.capacity || 0), 0);
                    const assignedSubjects = (cls.subjects || []).filter((s) => typeof s === 'object' && s?.name);

                    return (
                      <div
                        key={cls._id}
                        className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-display font-extrabold text-stone-900">{cls.name}</span>
                              <span className="px-2 py-0.5 rounded-md bg-white border border-stone-200 text-[10px] font-mono font-bold text-stone-600">
                                {cls.code}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-semibold">
                                {cls.wing}
                              </span>
                            </div>
                            <p className="text-xs text-stone-500 mt-1 tabular-nums">
                              {cls.sections?.length || 0} Sections • {clsStrength} / {clsCapacity} Scholars
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => openEditClass(cls)}
                              className="px-2.5 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-teal-700 hover:border-teal-400 flex items-center gap-1"
                            >
                              <Pencil className="w-3 h-3" /> Configure
                            </button>
                            <button
                              onClick={() => handleDeleteClass(cls)}
                              className="p-1.5 rounded-xl bg-white border border-stone-200 text-rose-600 hover:bg-rose-50"
                              title="Delete Class"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {(cls.sections || []).map((sec) => (
                            <span
                              key={sec.name}
                              className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-[11px] font-semibold text-stone-700"
                              title={sec.roomNo ? `Room: ${sec.roomNo}` : ''}
                            >
                              Sec {sec.name} ({sec.strength}/{sec.capacity})
                            </span>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-stone-200/70 flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mr-1">
                            Subjects:
                          </span>
                          {assignedSubjects.length > 0 ? (
                            assignedSubjects.map((sub) => (
                              <span
                                key={sub._id}
                                className="px-2 py-0.5 rounded-md bg-white border border-stone-200 text-[10px] font-semibold text-stone-700"
                              >
                                {sub.name.split('(')[0].trim()}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-stone-400 italic">None mapped yet</span>
                          )}
                        </div>

                        {cls.streams?.length > 0 && (
                          <div className="text-[11px] text-stone-600">
                            <strong>Streams:</strong> {cls.streams.join(' • ')}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: SUBJECTS */}
            {tab === 'subjects' && (
              <div className="overflow-x-auto rounded-2xl border border-stone-200/80">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 text-stone-500 uppercase text-[11px] border-b border-stone-200">
                    <tr>
                      <th className="py-3 px-4">Code</th>
                      <th className="py-3 px-4">Subject Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Assigned Classes</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {subjects.map((sub) => {
                      const assigned = getAssignedClassesForSubject(sub._id);
                      return (
                        <tr key={sub._id} className="hover:bg-stone-50/70">
                          <td className="py-3 px-4 font-mono font-bold text-stone-900">{sub.code}</td>
                          <td className="py-3 px-4 font-bold text-stone-900">{sub.name}</td>
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-semibold">
                              {sub.type}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {assigned.length > 0 ? (
                              <div className="flex flex-wrap gap-1 max-w-md">
                                {assigned.map((c) => (
                                  <span
                                    key={c._id}
                                    className="px-2 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-[10px] font-semibold text-stone-700"
                                  >
                                    {c.name}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[11px] text-stone-400 italic">Not assigned</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              onClick={() => openEditSubject(sub)}
                              className="p-1.5 rounded-lg bg-stone-100 hover:bg-teal-50 text-teal-700"
                              title="Edit Subject & Classes"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteSubject(sub)}
                              className="p-1.5 rounded-lg bg-stone-100 hover:bg-rose-50 text-rose-600"
                              title="Delete Subject"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: HOUSES, CATEGORIES & SCHEDULE */}
            {tab === 'houses' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <h4 className="font-display font-bold text-sm text-stone-900">School Houses</h4>
                    <div className="flex flex-wrap gap-2">
                      {houses.map((h, idx) => (
                        <span
                          key={`${h.name}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 font-bold text-stone-800"
                        >
                          <span>{h.name} ({h.color})</span>
                          <button
                            type="button"
                            onClick={() => setHouses((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-stone-400 hover:text-rose-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-200/70">
                      <input
                        type="text"
                        placeholder="House name"
                        value={newHouse.name}
                        onChange={(e) => setNewHouse({ ...newHouse, name: e.target.value })}
                        className="px-3 py-2 rounded-xl bg-white border border-stone-200 flex-1 min-w-[120px]"
                      />
                      <select
                        value={newHouse.color}
                        onChange={(e) => setNewHouse({ ...newHouse, color: e.target.value })}
                        className="px-3 py-2 rounded-xl bg-white border border-stone-200"
                      >
                        {HOUSE_COLORS.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleAddHouse}
                        className="px-3 py-2 rounded-xl bg-teal-700 text-white font-semibold"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <h4 className="font-display font-bold text-sm text-stone-900">Admission Categories / Quotas</h4>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((cat) => (
                        <span
                          key={cat}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 font-semibold text-stone-800"
                        >
                          <span>{cat}</span>
                          <button
                            type="button"
                            onClick={() => setCategories((prev) => prev.filter((c) => c !== cat))}
                            className="text-stone-400 hover:text-rose-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-stone-200/70">
                      <input
                        type="text"
                        placeholder="e.g. Sports Quota"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-white border border-stone-200 flex-1"
                      />
                      <button
                        type="button"
                        onClick={handleAddCategory}
                        className="px-3 py-2 rounded-xl bg-teal-700 text-white font-semibold"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-bold text-stone-800 block mb-1.5">Campus Rooms & Labs Summary</label>
                    <textarea
                      rows={2}
                      value={roomsSummary}
                      onChange={(e) => setRoomsSummary(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-stone-200 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-stone-800 block mb-1.5">Period & Shift Schedule Summary</label>
                    <textarea
                      rows={2}
                      value={scheduleSummary}
                      onChange={(e) => setScheduleSummary(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-stone-200 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveMeta}
                    className="px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center gap-2 disabled:opacity-60"
                  >
                    <Save className="w-4 h-4 text-teal-300" />
                    {saving ? 'Saving...' : 'Save Houses & Schedule'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Class Add / Edit Modal */}
      {classModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveClass}
            className="bg-white rounded-3xl border border-stone-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-base font-display font-extrabold text-stone-900">
                {editingClassId ? `Configure ${classForm.name}` : 'Add New Class & Sections'}
              </h3>
              <button type="button" onClick={() => setClassModalOpen(false)} className="p-1.5 rounded-lg hover:bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-stone-700 block mb-1">Class Name *</label>
                <input
                  type="text"
                  required
                  value={classForm.name}
                  onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                  placeholder="e.g. Class 6"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>
              <div>
                <label className="font-bold text-stone-700 block mb-1">Class Code *</label>
                <input
                  type="text"
                  required
                  value={classForm.code}
                  onChange={(e) => setClassForm({ ...classForm, code: e.target.value })}
                  placeholder="e.g. CLS-06"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 uppercase"
                />
              </div>
              <div>
                <label className="font-bold text-stone-700 block mb-1">Academic Wing *</label>
                <select
                  value={classForm.wing}
                  onChange={(e) => setClassForm({ ...classForm, wing: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                >
                  {WINGS.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">Streams (optional, comma-separated for XI-XII)</label>
              <input
                type="text"
                value={classForm.streamsText}
                onChange={(e) => setClassForm({ ...classForm, streamsText: e.target.value })}
                placeholder="Science (PCM / PCB), Commerce, Humanities"
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-stone-800">Sections, Seat Capacity & Rooms</label>
                <button
                  type="button"
                  onClick={addSectionRow}
                  className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 font-semibold"
                >
                  + Add Section
                </button>
              </div>

              <div className="space-y-2">
                {classForm.sections.map((sec, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-stone-50 p-2 rounded-xl border border-stone-200/70">
                    <input
                      type="text"
                      required
                      value={sec.name}
                      onChange={(e) => handleSectionChange(idx, 'name', e.target.value)}
                      placeholder="Sec"
                      className="col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 font-bold uppercase"
                    />
                    <input
                      type="number"
                      min="1"
                      value={sec.capacity}
                      onChange={(e) => handleSectionChange(idx, 'capacity', e.target.value)}
                      placeholder="Cap"
                      className="col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-stone-200"
                      title="Max Capacity"
                    />
                    <input
                      type="number"
                      min="0"
                      value={sec.strength}
                      onChange={(e) => handleSectionChange(idx, 'strength', e.target.value)}
                      placeholder="Students"
                      className="col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-stone-200"
                      title="Current Strength"
                    />
                    <input
                      type="text"
                      value={sec.roomNo}
                      onChange={(e) => handleSectionChange(idx, 'roomNo', e.target.value)}
                      placeholder="Room No"
                      className="col-span-2 px-2.5 py-1.5 rounded-lg bg-white border border-stone-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeSectionRow(idx)}
                      className="col-span-1 p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-stone-100">
              <div className="flex items-center justify-between">
                <label className="font-bold text-stone-800">
                  Subjects Taught in {classForm.name || 'this Class'} ({classForm.subjects.length} selected)
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setClassForm((prev) => ({ ...prev, subjects: subjects.map((s) => s._id) }))}
                    className="text-[11px] font-semibold text-teal-700 hover:underline"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setClassForm((prev) => ({ ...prev, subjects: [] }))}
                    className="text-[11px] font-semibold text-stone-500 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1">
                {subjects.map((sub) => {
                  const checked = classForm.subjects.includes(sub._id);
                  return (
                    <button
                      key={sub._id}
                      type="button"
                      onClick={() => toggleClassSubject(sub._id)}
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                        checked
                          ? 'bg-teal-50 border-teal-500 text-teal-900 font-semibold'
                          : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-white'
                      }`}
                    >
                      <span className="truncate">{sub.name}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-stone-200 shrink-0">
                        {sub.code}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setClassModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold flex items-center gap-1.5 disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5 text-teal-300" />
                {saving ? 'Saving...' : 'Save Class'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Simplified Subject Add / Edit Modal */}
      {subjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSubject}
            className="bg-white rounded-3xl border border-stone-200 shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-base font-display font-extrabold text-stone-900">
                {editingSubjectId ? 'Edit Subject & Assigned Classes' : 'Add New Subject'}
              </h3>
              <button type="button" onClick={() => setSubjectModalOpen(false)} className="p-1.5 rounded-lg hover:bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="font-bold text-stone-700 block mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  placeholder="e.g. Science / Biology / Mathematics"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Subject Code *</label>
                <input
                  type="text"
                  required
                  value={subjectForm.code}
                  onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                  placeholder="e.g. SUB-044"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 uppercase"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Category</label>
                <select
                  value={subjectForm.type}
                  onChange={(e) => setSubjectForm({ ...subjectForm, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                >
                  <option>Compulsory</option>
                  <option>Stream Core</option>
                  <option>Elective</option>
                  <option>Language</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-stone-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-bold text-stone-800">
                  Select Classes for this Subject ({subjectForm.classIds.length} selected)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {WINGS.map((wing) => (
                    <button
                      key={wing}
                      type="button"
                      onClick={() => selectWingClassesForSubject(wing)}
                      className="px-2 py-0.5 rounded-md bg-stone-100 hover:bg-teal-50 text-[10px] font-semibold text-stone-700"
                    >
                      + {wing}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSubjectForm((prev) => ({ ...prev, classIds: [] }))}
                    className="px-2 py-0.5 rounded-md bg-stone-100 hover:bg-rose-50 text-[10px] font-semibold text-rose-600"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-1">
                {classes.map((cls) => {
                  const selected = subjectForm.classIds.includes(cls._id);
                  return (
                    <button
                      key={cls._id}
                      type="button"
                      onClick={() => toggleSubjectClass(cls._id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                        selected
                          ? 'bg-[#0F2A26] text-white border-[#0F2A26]'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-teal-400'
                      }`}
                    >
                      {cls.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setSubjectModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold flex items-center gap-1.5 disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5 text-teal-300" />
                {saving ? 'Saving...' : 'Save Subject'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
