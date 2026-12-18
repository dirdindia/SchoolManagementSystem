import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, List, LayoutGrid, UserPlus, Eye } from 'lucide-react';
import { fetchAcademicOverview } from '../services/classesApi';

const houseColors = {
  Ashoka: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Tagore: 'bg-amber-50 text-amber-800 border-amber-200',
  Raman: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Shivaji: 'bg-rose-50 text-rose-700 border-rose-200'
};

export function AllStudentsPage({ students = [], onSelectStudent }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [feeFilter, setFeeFilter] = useState('All');
  const [houseFilter, setHouseFilter] = useState('All');
  const [houseOptions, setHouseOptions] = useState([]);
  const [studentViewMode, setStudentViewMode] = useState('table');

  useEffect(() => {
    fetchAcademicOverview()
      .then((data) => {
        if (data?.houses?.length) {
          setHouseOptions(data.houses.map((h) => h.name));
        }
      })
      .catch(() => {});
  }, []);

  const filteredStudents = students.filter(s => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.grade.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.parent.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFee = feeFilter === 'All' || (feeFilter === 'Paid' && s.fees === 'Paid') || (feeFilter === 'Due' && s.fees !== 'Paid');
    const matchesHouse = houseFilter === 'All' || s.house === houseFilter;
    return matchesSearch && matchesFee && matchesHouse;
  });

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-extrabold text-stone-900">All Students Directory ({filteredStudents.length})</h2>
          <p className="text-xs text-stone-500">Search scholars, filter by house or fee clearance, or open 360° student dossier.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, ID, parent..."
              className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs w-48 sm:w-56 focus:outline-none focus:bg-white focus:border-teal-500"
            />
          </div>

          <select value={houseFilter} onChange={e => setHouseFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold">
            <option value="All">All Houses</option>
            {houseOptions.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>

          <div className="flex bg-stone-100 p-1 rounded-xl">
            {['All', 'Paid', 'Due'].map(f => (
              <button
                key={f} onClick={() => setFeeFilter(f)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${feeFilter === f ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'}`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex bg-stone-100 p-1 rounded-xl">
            <button onClick={() => setStudentViewMode('table')} className={`p-1.5 rounded-lg ${studentViewMode === 'table' ? 'bg-white text-teal-700 shadow-2xs' : 'text-stone-500'}`} title="Table View">
              <List className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setStudentViewMode('grid')} className={`p-1.5 rounded-lg ${studentViewMode === 'grid' ? 'bg-white text-teal-700 shadow-2xs' : 'text-stone-500'}`} title="Card Grid View">
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>

          <button onClick={() => navigate('/new-admission')} className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-semibold flex items-center gap-1.5">
            <UserPlus className="w-3.5 h-3.5 text-teal-300" /> Admit Student
          </button>
        </div>
      </div>

      {studentViewMode === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50 text-stone-500 border-y border-stone-200/80 uppercase text-[11px]">
                <th className="py-3 px-4">Scholar</th><th className="py-3 px-4">Class & Roll</th>
                <th className="py-3 px-4">House & Quota</th><th className="py-3 px-4">Attendance</th>
                <th className="py-3 px-4">Fee Status</th><th className="py-3 px-4 text-right">Dossier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredStudents.map((stu) => (
                <tr key={stu.id} className="hover:bg-teal-50/30 transition-colors">
                  <td className="py-3.5 px-4 flex items-center gap-3">
                    <img src={stu.avatar} alt={stu.name} className="w-9 h-9 rounded-full object-cover border border-stone-200" />
                    <div>
                      <div className="font-bold text-stone-900">{stu.name}</div>
                      <div className="text-[11px] text-stone-500">{stu.id} • {stu.parent}</div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-stone-800">{stu.grade} <span className="text-stone-400">#{stu.roll}</span></td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${houseColors[stu.house] || 'bg-stone-100'}`}>
                      {stu.house}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-teal-700 font-bold tabular-nums">{stu.attendance}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      stu.fees === 'Paid' ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {stu.fees}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => onSelectStudent?.(stu)}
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
          {filteredStudents.map((stu) => (
            <motion.div
              key={stu.id} whileHover={{ y: -3 }}
              className="p-5 rounded-2xl border border-stone-200/80 bg-stone-50/50 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={stu.avatar} alt={stu.name} className="w-11 h-11 rounded-xl object-cover" />
                  <div>
                    <h4 className="text-sm font-bold text-stone-900">{stu.name}</h4>
                    <p className="text-[11px] text-stone-500">{stu.id} • Class {stu.grade}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${houseColors[stu.house] || 'bg-stone-100'}`}>
                  {stu.house}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs pt-3 border-t border-stone-200/70">
                <span className="text-stone-600">Att: <strong className="text-teal-700">{stu.attendance}</strong></span>
                <button onClick={() => onSelectStudent?.(stu)} className="text-teal-700 font-semibold hover:underline">
                  Open 360° Dossier &rarr;
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
