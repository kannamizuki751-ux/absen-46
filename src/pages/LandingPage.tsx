import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle, Users, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <CheckCircle className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-slate-900">EduPresence</span>
        </div>
        <Link 
          to="/login" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full font-medium transition-all shadow-lg shadow-blue-200"
        >
          Login
        </Link>
      </nav>

      {/* Hero Section */}
      <header className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-sky-400 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-6 leading-tight"
          >
            Revolusi Absensi <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-sky-400">
              Digital Masa Depan
            </span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto mb-10"
          >
            EduPresence adalah platform manajemen kehadiran cerdas yang dirancang untuk sekolah modern. 
            Tinggalkan kertas, beralih ke efisiensi digital yang akurat dan transparan.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Link 
              to="/login" 
              className="flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-slate-800 transition-all group"
            >
              Mulai Sekarang
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </header>

      {/* Features */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4 italic serif">Mengapa Memilih EduPresence?</h2>
            <div className="w-20 h-1 bg-blue-600 mx-auto rounded-full"></div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Clock className="w-8 h-8 text-blue-600" />}
              title="Real-Time Tracking"
              description="Pantau kehadiran guru dan siswa secara instan dari dashboard mana pun."
            />
            <FeatureCard 
              icon={<ShieldCheck className="w-8 h-8 text-blue-600" />}
              title="Akurasi Data"
              description="Sistem terintegrasi database yang menjamin keamanan dan validitas data absensi."
            />
            <FeatureCard 
              icon={<Users className="w-8 h-8 text-blue-600" />}
              title="Multi-Role Access"
              description="Akses khusus untuk Admin dan Guru dengan fitur yang disesuaikan kebutuhan."
            />
          </div>
        </div>
      </section>

      {/* What is Digital Attendance? */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold text-slate-900 mb-6">Apa itu Absensi Digital?</h2>
            <p className="text-slate-600 leading-relaxed mb-6">
              Absensi digital adalah metode pencatatan kehadiran menggunakan teknologi komputasi awan (cloud) 
              dan perangkat lunak. Berbeda dengan metode manual yang rentan terhadap kesalahan manusia dan 
              kerusakan fisik, absensi digital menawarkan kecepatan, kemudahan akses, dan laporan otomatis 
              yang dapat diunduh kapan saja.
            </p>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-slate-700">
                <CheckCircle className="text-green-500 w-5 h-5" />
                Efisiensi waktu dalam pencatatan
              </li>
              <li className="flex items-center gap-3 text-slate-700">
                <CheckCircle className="text-green-500 w-5 h-5" />
                Rekapitulasi otomatis tanpa hitung manual
              </li>
              <li className="flex items-center gap-3 text-slate-700">
                <CheckCircle className="text-green-500 w-5 h-5" />
                Transparansi data bagi semua pihak
              </li>
            </ul>
          </div>
          <div className="bg-gradient-to-br from-blue-600 to-sky-400 rounded-3xl p-8 aspect-square flex items-center justify-center shadow-2xl">
            <motion.div 
              animate={{ y: [0, -20, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="bg-white/10 backdrop-blur-md p-10 rounded-2xl border border-white/20"
            >
              <CheckCircle className="text-white w-32 h-32" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <CheckCircle className="text-blue-400 w-6 h-6" />
            <span className="text-xl font-bold">EduPresence</span>
          </div>
          <p className="text-slate-400 text-sm">
            &copy; 2026 EduPresence. Solusi Absensi Digital Terpercaya.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-100 hover:border-blue-200 transition-all hover:shadow-xl hover:shadow-blue-50 group">
      <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-600">{description}</p>
    </div>
  );
}
