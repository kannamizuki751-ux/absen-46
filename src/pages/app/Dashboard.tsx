import { Profile } from '../../types';
import { motion } from 'motion/react';
import { Users, UserCheck, Calendar, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

interface DashboardProps {
  profile: Profile | null;
}

export default function Dashboard({ profile }: DashboardProps) {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    todayAttendance: 0,
    attendanceRate: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    const { count: studentCount } = await supabase.from('students').select('*', { count: 'exact', head: true });
    const { count: teacherCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
    
    const today = new Date().toISOString().split('T')[0];
    const { count: attendanceCount } = await supabase
      .from('student_attendance')
      .select('*', { count: 'exact', head: true })
      .eq('date', today)
      .eq('status', 'present');

    setStats({
      totalStudents: studentCount || 0,
      totalTeachers: teacherCount || 0,
      todayAttendance: attendanceCount || 0,
      attendanceRate: studentCount ? Math.round(((attendanceCount || 0) / studentCount) * 100) : 0
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Selamat datang kembali, {profile?.full_name}!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Siswa" 
          value={stats.totalStudents.toString()} 
          icon={<Users className="w-6 h-6 text-blue-600" />}
          color="bg-blue-50"
        />
        <StatCard 
          title="Total Guru" 
          value={stats.totalTeachers.toString()} 
          icon={<UserCheck className="w-6 h-6 text-sky-600" />}
          color="bg-sky-50"
        />
        <StatCard 
          title="Hadir Hari Ini" 
          value={stats.todayAttendance.toString()} 
          icon={<Calendar className="w-6 h-6 text-emerald-600" />}
          color="bg-emerald-50"
        />
        <StatCard 
          title="Persentase" 
          value={`${stats.attendanceRate}%`} 
          icon={<TrendingUp className="w-6 h-6 text-orange-600" />}
          color="bg-orange-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-6 italic serif">Aktivitas Terakhir</h3>
          <div className="space-y-4">
            <p className="text-slate-500 text-sm text-center py-10">Belum ada aktivitas terbaru.</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-8 rounded-3xl text-white shadow-xl shadow-blue-200">
          <h3 className="text-xl font-bold mb-4">Informasi Sistem</h3>
          <p className="text-blue-100 mb-6 leading-relaxed">
            Sistem EduPresence membantu Anda mengelola absensi dengan lebih efisien. 
            Pastikan data siswa diperbarui secara berkala untuk akurasi rekapitulasi.
          </p>
          <div className="bg-white/10 p-4 rounded-2xl border border-white/20">
            <p className="text-sm font-medium">Status Server: <span className="text-emerald-400">Online</span></p>
            <p className="text-sm font-medium">Versi: 1.0.0</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string, value: string, icon: any, color: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4"
    >
      <div className={cn("p-4 rounded-2xl", color)}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </motion.div>
  );
}
