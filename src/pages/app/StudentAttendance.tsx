import { useState, useEffect } from 'react';
import { Profile, Student, StudentAttendance } from '../../types';
import { supabase } from '../../lib/supabase';
import { Search, Filter, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

interface StudentAttendanceProps {
  profile: Profile | null;
}

export default function StudentAttendancePage({ profile }: StudentAttendanceProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Record<string, StudentAttendance['status']>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('Semua');
  const [selectedMajor, setSelectedMajor] = useState('Semua');

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    fetchStudents();
    fetchTodayAttendance();
  }, []);

  async function fetchStudents() {
    const { data } = await supabase.from('students').select('*').order('name');
    setStudents(data || []);
    setLoading(false);
  }

  async function fetchTodayAttendance() {
    const { data } = await supabase
      .from('student_attendance')
      .select('*')
      .eq('date', today);
    
    const attendanceMap: Record<string, StudentAttendance['status']> = {};
    data?.forEach(item => {
      attendanceMap[item.student_id] = item.status;
    });
    setAttendance(attendanceMap);
  }

  const handleAttendance = async (studentId: string, status: StudentAttendance['status']) => {
    if (!profile) return;
    
    // Optimistic update
    setAttendance(prev => ({ ...prev, [studentId]: status }));

    try {
      const { error } = await supabase
        .from('student_attendance')
        .upsert({
          student_id: studentId,
          date: today,
          status,
          teacher_id: profile.id,
          timestamp: new Date().toISOString()
        });

      if (error) throw error;
    } catch (err) {
      console.error('Error saving student attendance:', err);
      // Rollback on error
      fetchTodayAttendance();
    }
  };

  // Extract unique levels and majors for filters
  const levels = ['Semua', '10', '11', '12'];
  const majors = ['Semua', 'RPL', 'MPLB', 'BR', 'AKL', 'DKV'];

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.nism.includes(search);
    
    const matchesLevel = selectedLevel === 'Semua' || 
                        s.class.toUpperCase().startsWith(selectedLevel.toUpperCase());
    
    const matchesMajor = selectedMajor === 'Semua' || 
                        s.class.toUpperCase().includes(selectedMajor.toUpperCase());
                        
    return matchesSearch && matchesLevel && matchesMajor;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Absensi Siswa</h1>
          <p className="text-slate-500">Input kehadiran siswa untuk hari ini: {format(new Date(), 'dd MMMM yyyy')}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative md:col-span-2">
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
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif text-center">Kehadiran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={2} className="py-10 text-center text-slate-500">Memuat data...</td></tr>
              ) : filteredStudents.length === 0 ? (
                <tr><td colSpan={2} className="py-10 text-center text-slate-500">Tidak ada siswa ditemukan.</td></tr>
              ) : filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4">
                    <p className="font-bold text-slate-900">{student.name}</p>
                    <p className="text-xs text-slate-500">{student.nism} • {student.class}</p>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <StatusToggle 
                        active={attendance[student.id] === 'present'} 
                        onClick={() => handleAttendance(student.id, 'present')}
                        icon={<CheckCircle className="w-5 h-5" />}
                        label="H"
                        color="emerald"
                        title="Hadir"
                      />
                      <StatusToggle 
                        active={attendance[student.id] === 'late'} 
                        onClick={() => handleAttendance(student.id, 'late')}
                        icon={<Clock className="w-5 h-5" />}
                        label="T"
                        color="orange"
                        title="Terlambat"
                      />
                      <StatusToggle 
                        active={attendance[student.id] === 'leave'} 
                        onClick={() => handleAttendance(student.id, 'leave')}
                        icon={<AlertCircle className="w-5 h-5" />}
                        label="I"
                        color="blue"
                        title="Izin"
                      />
                      <StatusToggle 
                        active={attendance[student.id] === 'absent'} 
                        onClick={() => handleAttendance(student.id, 'absent')}
                        icon={<XCircle className="w-5 h-5" />}
                        label="A"
                        color="red"
                        title="Alpa"
                      />
                    </div>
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

function StatusToggle({ active, onClick, icon, label, color, title }: any) {
  const colors: any = {
    emerald: active ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-emerald-600 border-slate-200 hover:border-emerald-200",
    orange: active ? "bg-orange-600 text-white border-orange-600" : "bg-white text-orange-600 border-slate-200 hover:border-orange-200",
    blue: active ? "bg-blue-600 text-white border-blue-600" : "bg-white text-blue-600 border-slate-200 hover:border-blue-200",
    red: active ? "bg-red-600 text-white border-red-600" : "bg-white text-red-600 border-slate-200 hover:border-red-200",
  };

  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        "w-10 h-10 rounded-xl border flex items-center justify-center transition-all",
        colors[color]
      )}
    >
      <span className="text-sm font-bold">{label}</span>
    </button>
  );
}
