import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Profile } from './types';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/app/Dashboard';
import TeacherAttendancePage from './pages/app/TeacherAttendance';
import StudentAttendancePage from './pages/app/StudentAttendance';
import RecapTeacherPage from './pages/app/RecapTeacher';
import RecapStudentPage from './pages/app/RecapStudent';
import StudentDataPage from './pages/app/StudentData';
import AppLayout from './components/AppLayout';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code === 'PGRST116') {
        // Profile doesn't exist, check if it's the first user
        const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
        const role = count === 0 ? 'admin' : 'teacher';
        
        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert([{ id: userId, email: session?.user.email, role, full_name: session?.user.user_metadata.full_name || 'User' }])
          .select()
          .single();
        
        if (!createError) setProfile(newProfile);
      } else if (data) {
        setProfile(data);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={session ? <Navigate to="/app" /> : <LoginPage />} />
        
        <Route path="/app" element={session ? <AppLayout profile={profile} /> : <Navigate to="/login" />}>
          <Route index element={<Dashboard profile={profile} />} />
          <Route path="absensi-guru" element={<TeacherAttendancePage profile={profile} />} />
          <Route path="absensi-siswa" element={<StudentAttendancePage profile={profile} />} />
          
          {/* Rekap Routes */}
          <Route path="rekap" element={<Navigate to="/app/rekap/siswa" />} />
          <Route path="rekap/siswa" element={<RecapStudentPage profile={profile} />} />
          
          {/* Admin Only Routes */}
          {profile?.role === 'admin' && (
            <>
              <Route path="rekap/guru" element={<RecapTeacherPage profile={profile} />} />
              <Route path="data-siswa" element={<StudentDataPage profile={profile} />} />
            </>
          )}
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}
