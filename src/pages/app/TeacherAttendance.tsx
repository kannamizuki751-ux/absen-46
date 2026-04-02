import { useState, useEffect } from 'react';
import { Profile, TeacherAttendance } from '../../types';
import { supabase } from '../../lib/supabase';
import { CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

interface TeacherAttendanceProps {
  profile: Profile | null;
}

export default function TeacherAttendancePage({ profile }: TeacherAttendanceProps) {
  const [loading, setLoading] = useState(false);
  const [attendance, setAttendance] = useState<TeacherAttendance | null>(null);
  const [history, setHistory] = useState<TeacherAttendance[]>([]);

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (profile) {
      fetchTodayAttendance();
      fetchHistory();
    }
  }, [profile]);

  async function fetchTodayAttendance() {
    const { data } = await supabase
      .from('teacher_attendance')
      .select('*')
      .eq('user_id', profile?.id)
      .eq('date', today)
      .single();
    
    setAttendance(data);
  }

  async function fetchHistory() {
    const { data } = await supabase
      .from('teacher_attendance')
      .select('*')
      .eq('user_id', profile?.id)
      .order('date', { ascending: false })
      .limit(5);
    
    setHistory(data || []);
  }

  const handleAttendance = async (status: TeacherAttendance['status']) => {
    if (!profile) return;
    setLoading(true);

    try {
      const { error } = await supabase
        .from('teacher_attendance')
        .upsert({
          user_id: profile.id,
          date: today,
          status,
          timestamp: new Date().toISOString()
        });

      if (error) throw error;
      fetchTodayAttendance();
      fetchHistory();
    } catch (err) {
      console.error('Error marking attendance:', err);
      alert('Gagal melakukan absensi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Absensi Guru</h1>
        <p className="text-slate-500">Lakukan absensi mandiri Anda hari ini.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-slate-900 italic serif">Status Hari Ini</h3>
                <p className="text-slate-500">{format(new Date(), 'EEEE, dd MMMM yyyy')}</p>
              </div>
              {attendance ? (
                <div className={cn(
                  "px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2",
                  attendance.status === 'present' ? "bg-emerald-50 text-emerald-600" :
                  attendance.status === 'late' ? "bg-orange-50 text-orange-600" :
                  "bg-red-50 text-red-600"
                )}>
                  <CheckCircle className="w-4 h-4" />
                  {attendance.status.toUpperCase()}
                </div>
              ) : (
                <div className="px-4 py-2 rounded-full bg-slate-100 text-slate-500 text-sm font-bold">
                  BELUM ABSEN
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <AttendanceButton 
                status="present" 
                label="Hadir" 
                icon={<CheckCircle />} 
                active={attendance?.status === 'present'}
                onClick={() => handleAttendance('present')}
                disabled={loading}
                color="emerald"
              />
              <AttendanceButton 
                status="late" 
                label="Terlambat" 
                icon={<Clock />} 
                active={attendance?.status === 'late'}
                onClick={() => handleAttendance('late')}
                disabled={loading}
                color="orange"
              />
              <AttendanceButton 
                status="leave" 
                label="Izin" 
                icon={<AlertCircle />} 
                active={attendance?.status === 'leave'}
                onClick={() => handleAttendance('leave')}
                disabled={loading}
                color="blue"
              />
              <AttendanceButton 
                status="absent" 
                label="Alpa" 
                icon={<XCircle />} 
                active={attendance?.status === 'absent'}
                onClick={() => handleAttendance('absent')}
                disabled={loading}
                color="red"
              />
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-6 italic serif">Riwayat Terakhir</h3>
            <div className="space-y-4">
              {history.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div>
                    <p className="font-semibold text-slate-900">{format(new Date(item.date), 'dd MMM yyyy')}</p>
                    <p className="text-xs text-slate-500">{format(new Date(item.timestamp), 'HH:mm:ss')}</p>
                  </div>
                  <span className={cn(
                    "text-xs font-bold px-3 py-1 rounded-full uppercase",
                    item.status === 'present' ? "text-emerald-600 bg-emerald-100" :
                    item.status === 'late' ? "text-orange-600 bg-orange-100" :
                    "text-red-600 bg-red-100"
                  )}>
                    {item.status}
                  </span>
                </div>
              ))}
              {history.length === 0 && <p className="text-center text-slate-500 py-4">Belum ada riwayat.</p>}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-sky-500 p-8 rounded-3xl text-white shadow-xl shadow-blue-100">
            <h3 className="text-xl font-bold mb-4">Panduan Absensi</h3>
            <ul className="space-y-3 text-sm text-blue-50">
              <li className="flex gap-2">
                <span className="font-bold">1.</span>
                Pilih status kehadiran sesuai kondisi Anda hari ini.
              </li>
              <li className="flex gap-2">
                <span className="font-bold">2.</span>
                Sistem akan mencatat waktu (timestamp) saat Anda menekan tombol.
              </li>
              <li className="flex gap-2">
                <span className="font-bold">3.</span>
                Anda dapat mengubah status absensi sebelum hari berakhir.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function AttendanceButton({ status, label, icon, active, onClick, disabled, color }: any) {
  const colors: any = {
    emerald: active ? "bg-emerald-600 text-white border-emerald-600" : "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100",
    orange: active ? "bg-orange-600 text-white border-orange-600" : "bg-orange-50 text-orange-600 border-orange-100 hover:bg-orange-100",
    blue: active ? "bg-blue-600 text-white border-blue-600" : "bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100",
    red: active ? "bg-red-600 text-white border-red-600" : "bg-red-50 text-red-600 border-red-100 hover:bg-red-100",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all gap-2",
        colors[color],
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      {icon}
      <span className="text-xs font-bold uppercase">{label}</span>
    </button>
  );
}
