import { useState, useEffect, FormEvent } from 'react';
import { Profile, Student } from '../../types';
import { supabase } from '../../lib/supabase';
import { Plus, Search, Edit2, Trash2, X, Check, Filter } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface StudentDataProps {
  profile: Profile | null;
}

export default function StudentDataPage({ profile }: StudentDataProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('Semua');
  const [selectedMajor, setSelectedMajor] = useState('Semua');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    nism: '',
    name: '',
    level: '',
    major: '',
    suffix: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    const { data } = await supabase.from('students').select('*').order('class').order('name');
    setStudents(data || []);
    setLoading(false);
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.level || !formData.major) {
      alert('Silakan pilih Kelas dan Jurusan terlebih dahulu.');
      setLoading(false);
      return;
    }

    const level = formData.level;
    const major = formData.major;
    const suffix = formData.suffix || '';
    const fullClass = `${level} ${major} ${suffix}`.trim();

    try {
      if (editingStudent) {
        const { error } = await supabase
          .from('students')
          .update({
            nism: formData.nism,
            name: formData.name,
            class: fullClass
          })
          .eq('id', editingStudent.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('students')
          .insert([{
            nism: formData.nism,
            name: formData.name,
            class: fullClass
          }]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      setEditingStudent(null);
      setFormData({ nism: '', name: '', level: '', major: '', suffix: '' });
      fetchStudents();
    } catch (err) {
      console.error('Error saving student:', err);
      alert('Gagal menyimpan data siswa.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus data siswa ini?')) return;
    
    setLoading(true);
    try {
      const { error } = await supabase.from('students').delete().eq('id', id);
      if (error) {
        console.error('Supabase delete error:', error);
        throw error;
      }
      await fetchStudents();
      alert('Data siswa berhasil dihapus.');
    } catch (err: any) {
      console.error('Error deleting student:', err);
      alert('Gagal menghapus data siswa: ' + (err.message || 'Error tidak diketahui'));
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    const classStr = student.class || '';
    const parts = classStr.split(' ');
    
    // Filter out 'undefined' strings if they accidentally got into the DB
    const cleanParts = parts.map(p => p === 'undefined' ? '' : p);
    
    setFormData({
      nism: student.nism,
      name: student.name,
      level: cleanParts[0] || '10',
      major: cleanParts[1] || 'RPL',
      suffix: cleanParts.slice(2).join(' ') || ''
    });
    setIsModalOpen(true);
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                         s.nism.includes(search);
    
    const className = (s.class || '').toUpperCase();
    const matchesLevel = selectedLevel === 'Semua' || 
                        className.startsWith(selectedLevel.toUpperCase());
    
    const matchesMajor = selectedMajor === 'Semua' || 
                        className.includes(selectedMajor.toUpperCase());
                        
    return matchesSearch && matchesLevel && matchesMajor;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Data Siswa</h1>
          <p className="text-slate-500">Kelola informasi seluruh siswa di aplikasi.</p>
        </div>
        <button 
          onClick={() => {
            setEditingStudent(null);
            setFormData({ nism: '', name: '', level: '', major: '', suffix: '' });
            setIsModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-blue-200"
        >
          <Plus className="w-5 h-5" />
          Tambah Siswa
        </button>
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
              <option value="Semua">Semua Jurusan</option>
              <option value="RPL">RPL</option>
              <option value="MPLB">MPLB</option>
              <option value="BR">BR</option>
              <option value="AKL">AKL</option>
              <option value="DKV">DKV</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">NISM</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">Nama</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif">Kelas</th>
                <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider italic serif text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={4} className="py-10 text-center text-slate-500">Memuat data...</td></tr>
              ) : filteredStudents.length === 0 ? (
                <tr><td colSpan={4} className="py-10 text-center text-slate-500">Tidak ada data siswa.</td></tr>
              ) : filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4 font-mono text-sm">{student.nism}</td>
                  <td className="py-4 px-4 font-bold text-slate-900">{student.name}</td>
                  <td className="py-4 px-4">
                    <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold">
                      {student.class}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => openEditModal(student)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(student.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">
                {editingStudent ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">NISM</label>
                <input 
                  type="text" 
                  required
                  value={formData.nism}
                  onChange={(e) => setFormData({ ...formData, nism: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Contoh: 123456"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Contoh: Ahmad Subarjo"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Tingkat</label>
                  <select 
                    required
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="" disabled>Kelas</option>
                    <option value="10">10 (X)</option>
                    <option value="11">11 (XI)</option>
                    <option value="12">12 (XII)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Jurusan</label>
                  <select 
                    required
                    value={formData.major}
                    onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="" disabled>Jurusan</option>
                    <option value="RPL">RPL</option>
                    <option value="MPLB">MPLB</option>
                    <option value="BR">BR</option>
                    <option value="AKL">AKL</option>
                    <option value="DKV">DKV</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nomor/Keterangan Kelas (Opsional)</label>
                <input 
                  type="text" 
                  value={formData.suffix}
                  onChange={(e) => setFormData({ ...formData, suffix: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Contoh: 1, 2, atau Unggulan"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
                >
                  {loading ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
