import { useState, useEffect } from 'react';
import { Profile, StudentAttendance } from '../../types';
import { supabase } from '../../lib/supabase';
import { Search, Download, Calendar, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../../lib/utils';

interface RecapStudentProps {
  profile: Profile | null;
}

export default function RecapStudentPage({ profile }: RecapStudentProps) {
  const [history, setHistory] = useState<StudentAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedLevel, setSelectedLevel] = useState('Semua');
  const [selectedMajor, setSelectedMajor] = useState('Semua');

  useEffect(() => {
    fetchRecap();
  }, [selectedDate]);

  async function fetchRecap() {
    setLoading(true);
    const { data } = await supabase
      .from('student_attendance')
      .select('*, students(*)')
      .eq('date', selectedDate);
    
    setHistory(data || []);
    setLoading(false);
  }

  // Static levels and majors for filters
  const levels = ['Semua', '10', '11', '12'];
  const majors = ['Semua', 'RPL', 'MPLB', 'BR', 'AKL', 'DKV'];
  
  const filteredHistory = history.filter(item => {
    const matchesSearch = item.students?.name.toLowerCase().includes(search.toLowerCase()) ||
                         item.students?.nism.includes(search);
    
    const className = item.students?.class || '';
    const matchesLevel = selectedLevel === 'Semua' || 
                        className.toUpperCase().startsWith(selectedLevel.toUpperCase());
    
    const matchesMajor = selectedMajor === 'Semua' || 
                        className.toUpperCase().includes(selectedMajor.toUpperCase());

    return matchesSearch && matchesLevel && matchesMajor;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Rekap Absensi Siswa</h1>
          <p className="text-slate-500">Laporan kehadiran siswa harian.</p>
        </div>
        <button className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-200">
          <Download className="w-5 h-5" />
          Export Excel
        </button>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Cari nama atau NISM..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <select 
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer text-sm"
            >
              <option value="Semua">Semua Tingkat</option>
              <option value="10">Kelas 10</option>
              <option value="11">Kelas 11</option>
              <option value="12">Kelas 12</option>
            </select>
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <select 
              value={selectedMajor}
              onChange={(e) => setSelectedMajor(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer text-sm"
            >
              {majors.map(m => (
                <option key={m} value={m}>{m === 'Semua' ? 'Semua Jurusan' : m}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">Siswa</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">Kelas</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">Waktu</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={4} className="py-10 text-center text-slate-500">Memuat data...</td></tr>
              ) : filteredHistory.length === 0 ? (
                <tr><td colSpan={4} className="py-10 text-center text-slate-500">Tidak ada data untuk tanggal ini.</td></tr>
              ) : filteredHistory.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4">
                    <p className="font-bold text-slate-900">{item.students?.name}</p>
                    <p className="text-xs text-slate-500">{item.students?.nism}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">
                      {item.students?.class}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-600">
                    {format(new Date(item.timestamp), 'HH:mm:ss')}
                  </td>
                  <td className="py-4 px-4">
                    <span className={cn(
                      "text-xs font-bold px-3 py-1 rounded-full uppercase",
                      item.status === 'present' ? "text-emerald-600 bg-emerald-100" :
                      item.status === 'late' ? "text-orange-600 bg-orange-100" :
                      item.status === 'leave' ? "text-blue-600 bg-blue-100" :
                      "text-red-600 bg-red-100"
                    )}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
