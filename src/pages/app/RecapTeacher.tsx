import { useState, useEffect } from 'react';
import { Profile, TeacherAttendance } from '../../types';
import { supabase } from '../../lib/supabase';
import { Search, Download, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../../lib/utils';

interface RecapTeacherProps {
  profile: Profile | null;
}

export default function RecapTeacherPage({ profile }: RecapTeacherProps) {
  const [history, setHistory] = useState<TeacherAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    fetchRecap();
  }, [selectedDate]);

  async function fetchRecap() {
    setLoading(true);
    const { data } = await supabase
      .from('teacher_attendance')
      .select('*, profiles(*)')
      .eq('date', selectedDate);
    
    setHistory(data || []);
    setLoading(false);
  }

  const filteredHistory = history.filter(item => 
    item.profiles?.full_name.toLowerCase().includes(search.toLowerCase()) ||
    item.profiles?.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Rekap Absensi Guru</h1>
          <p className="text-slate-500">Laporan kehadiran seluruh guru dan staf.</p>
        </div>
        <button className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 hover:bg-slate-800">
          <Download className="w-5 h-5" />
          Export PDF
        </button>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Cari nama guru..."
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">Guru</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">Waktu</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={3} className="py-10 text-center text-slate-500">Memuat data...</td></tr>
              ) : filteredHistory.length === 0 ? (
                <tr><td colSpan={3} className="py-10 text-center text-slate-500">Tidak ada data untuk tanggal ini.</td></tr>
              ) : filteredHistory.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4">
                    <p className="font-bold text-slate-900">{item.profiles?.full_name}</p>
                    <p className="text-xs text-slate-500">{item.profiles?.email}</p>
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-600">
                    {format(new Date(item.timestamp), 'HH:mm:ss')}
                  </td>
                  <td className="py-4 px-4">
                    <span className={cn(
                      "text-xs font-bold px-3 py-1 rounded-full uppercase",
                      item.status === 'present' ? "text-emerald-600 bg-emerald-100" :
                      item.status === 'late' ? "text-orange-600 bg-orange-100" :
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
