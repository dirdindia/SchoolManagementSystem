import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, List, LayoutGrid, UserCheck, Eye } from 'lucide-react';

export function AllTeachersRolesPage({ teachers = [], onSelectTeacher }) {
  const navigate = useNavigate();
  const [teacherSearch, setTeacherSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [teacherViewMode, setTeacherViewMode] = useState('table');

  const filteredTeachers = teachers.filter(t => {
    const matchesSearch =
      t.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      t.id.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      t.subject.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      t.classes.toLowerCase().includes(teacherSearch.toLowerCase());
    const matchesDept = deptFilter === 'All' || t.dept === deptFilter;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-extrabold text-stone-900">All Teachers & Faculty Directory ({filteredTeachers.length})</h2>
          <p className="text-xs text-stone-500">View every teacher’s live status, non-biometric portal check-in, subjects, workload & compliance dossier.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text" value={teacherSearch} onChange={(e) => setTeacherSearch(e.target.value)}
              placeholder="Search teacher, EMP ID, subject..."
              className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs w-48 sm:w-56 focus:outline-none focus:bg-white focus:border-teal-500"
            />
          </div>

          <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold">
            <option value="All">All Departments</option>
            <option value="Science">Science</option><option value="Mathematics">Mathematics</option>
            <option value="Computer & AI">Computer & AI</option><option value="Languages">Languages</option>
            <option value="Sports & PE">Sports & PE</option>
          </select>

          <div className="flex bg-stone-100 p-1 rounded-xl">
            <button onClick={() => setTeacherViewMode('table')} className={`p-1.5 rounded-lg ${teacherViewMode === 'table' ? 'bg-white text-teal-700 shadow-2xs' : 'text-stone-500'}`} title="Table View">
              <List className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setTeacherViewMode('grid')} className={`p-1.5 rounded-lg ${teacherViewMode === 'grid' ? 'bg-white text-teal-700 shadow-2xs' : 'text-stone-500'}`} title="Card Grid View">
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>

          <button onClick={() => navigate('/onboard-teacher')} className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-semibold flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-teal-300" /> Onboard Teacher
          </button>
        </div>
      </div>

      {teacherViewMode === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 border-y border-stone-200/80 uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4">Faculty</th><th className="py-3 px-4">Subject & Classes</th>
                <th className="py-3 px-4">Portal Check-In</th><th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Live Status</th><th className="py-3 px-4 text-right">View Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredTeachers.map((tch) => (
                <tr key={tch.id} className="hover:bg-teal-50/30 transition-colors">
                  <td className="py-3.5 px-4 flex items-center gap-3">
                    <img src={tch.avatar} alt={tch.name} className="w-9 h-9 rounded-full object-cover border border-stone-200" />
                    <div>
                      <div className="font-bold text-stone-900">{tch.name}</div>
                      <div className="text-[11px] text-stone-500">{tch.id} • {tch.dept}</div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-teal-800">{tch.subject}</div>
                    <div className="text-[11px] text-stone-500">{tch.classes}</div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-teal-700">{tch.checkIn}</td>
                  <td className="py-3.5 px-4 text-orange-600 font-bold">{tch.rating}</td>
                  <td className="py-3.5 px-4"><span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 font-semibold border border-teal-200">{tch.status}</span></td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => onSelectTeacher?.(tch)}
                      className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-[#0F2A26] text-teal-800 hover:text-white font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeachers.map((tch) => (
            <motion.div
              key={tch.id} whileHover={{ y: -3 }}
              className="p-5 rounded-2xl border border-stone-200/80 bg-stone-50/50 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={tch.avatar} alt={tch.name} className="w-11 h-11 rounded-xl object-cover" />
                  <div>
                    <h4 className="text-sm font-bold text-stone-900">{tch.name}</h4>
                    <p className="text-[11px] text-stone-500">{tch.id} • {tch.dept}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                  {tch.status}
                </span>
              </div>
              <p className="text-xs text-stone-600">{tch.subject} ({tch.classes})</p>
              <div className="flex items-center justify-between text-xs pt-3 border-t border-stone-200/70">
                <span className="text-stone-500">Check-in: <strong className="text-teal-700">{tch.checkIn}</strong></span>
                <button onClick={() => onSelectTeacher?.(tch)} className="text-teal-700 font-semibold hover:underline">
                  Open Profile &rarr;
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
