import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function FormUser() {
    const navigate = useNavigate();

    // State untuk menampung seluruh field sesuai tabel users
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'pelanggan',
        nama_lengkap: '',
        email: '',        // opsional
        alamat: '',       // opsional
        no_hp: '',        // opsional
    });

    const [loading, setLoading] = useState(false);
    const [errorValidation, setErrorValidation] = useState({}); // Menampung error validasi dari Laravel

    // REVISI: Proteksi halaman, jika admin belum login / token hilang, langsung tendang balik ke login
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Akses ditolak. Silakan login terlebih dahulu.");
            navigate('/login');
        }
    }, [navigate]);

    // Fungsi menangani perubahan input form
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
        
        // Hapus pesan error field tertentu jika admin mulai mengetik ulang
        if (errorValidation[name]) {
            setErrorValidation({
                ...errorValidation,
                [name]: ''
            });
        }
    };

    // Fungsi Submit Data NYATA ke Backend Laravel
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorValidation({}); // Reset error lama sebelum submit

        // REVISI: Ambil token dari localStorage untuk dikirim ke Header API
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Sesi Anda tidak valid. Silakan login kembali.");
            navigate('/login');
            return;
        }

        try {
            const response = await fetch('http://127.0.0.1:8000/api/users', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}` // REVISI: Wajib disertakan agar tidak terkena error 401
                },
                body: JSON.stringify(formData),
            });

            // REVISI: Antisipasi jika di tengah jalan token kedaluwarsa
            if (response.status === 401) {
                localStorage.removeItem('token');
                alert("Sesi Anda telah berakhir. Silakan login kembali.");
                navigate('/login');
                return;
            }

            const result = await response.json();

            if (response.ok && result.success) {
                // Skenario 1: Berhasil menyimpan data ke database
                alert(`Akun ${result.data.nama_lengkap} (${result.data.role}) berhasil didaftarkan!`);
                navigate('/admin/pengguna'); // Kembali ke halaman tabel utama pengguna
            } else if (response.status === 422) {
                // Skenario 2: Gagal validasi di Validator::make Laravel (misal: username kembar)
                setErrorValidation(result.errors || {});
                alert("Gagal mendaftarkan akun. Silakan periksa kembali isian form Anda.");
            } else {
                // Skenario 3: Error sistem internal lainnya
                alert(result.message || "Terjadi kesalahan pada sistem backend.");
            }
        } catch (error) {
            console.error("Gagal koneksi ke API server:", error);
            alert("Tidak dapat terhubung ke server database. Pastikan Laravel Anda sudah berjalan (php artisan serve)!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 mx-auto my-4">
            
            {/* Header Form */}
            <div className="flex items-center gap-3 mb-5 border-b border-gray-100 pb-3">
                <button 
                    type="button" 
                    onClick={() => navigate(-1)} 
                    className="text-gray-400 hover:text-gray-600 text-xl transition-colors font-bold"
                >
                    ←
                </button>
                <div>
                    <h2 className="text-base sm:text-lg font-black text-gray-800 uppercase tracking-wide">
                         Tambah Akun / Member Baru
                    </h2>
                    <p className="text-[10px] sm:text-xs text-gray-400 font-semibold">
                        Pendaftaran hak akses admin atau member resmi GOR Garuda 99
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* BAGIAN 1: KREDENSIAL UTAMA (WAJIB) */}
                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100 space-y-3">
                    <h3 className="text-xs font-bold uppercase text-[#053E2E] tracking-wider">🔑 Data Utama (Wajib)</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1">Username</label>
                            <input 
                                type="text" name="username" required
                                value={formData.username} onChange={handleChange}
                                placeholder="Contoh: budisatoso99"
                                className={`w-full p-2 border rounded-lg text-xs sm:text-sm outline-none font-medium bg-white ${errorValidation.username ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#053E2E]'}`}
                            />
                            {errorValidation.username && (
                                <span className="text-[10px] text-red-500 font-semibold mt-0.5 block">❌ {errorValidation.username[0]}</span>
                            )}
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1">Password</label>
                            <input 
                                type="password" name="password" required
                                value={formData.password} onChange={handleChange}
                                placeholder="Minimal 6 karakter..."
                                className={`w-full p-2 border rounded-lg text-xs sm:text-sm outline-none font-medium bg-white ${errorValidation.password ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#053E2E]'}`}
                            />
                            {errorValidation.password && (
                                <span className="text-[10px] text-red-500 font-semibold mt-0.5 block">❌ {errorValidation.password[0]}</span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1">Nama Lengkap</label>
                            <input 
                                type="text" name="nama_lengkap" required
                                value={formData.nama_lengkap} onChange={handleChange}
                                placeholder="Masukkan nama sesuai KTP..."
                                className="w-full p-2 border border-gray-200 rounded-lg text-xs sm:text-sm focus:border-[#053E2E] outline-none font-medium bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1">Hak Akses (Role)</label>
                            <select 
                                name="role" required
                                value={formData.role} onChange={handleChange}
                                className="w-full p-2 border border-gray-200 bg-white rounded-lg text-xs sm:text-sm outline-none focus:border-[#053E2E] font-semibold"
                            >
                                <option value="pelanggan">👥 Pelanggan</option>
                                <option value="admin">🛠️ Admin</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* BAGIAN 2: DATA KONTAK & PROFIL (OPSIONAL) */}
                <div className="p-3 border border-dashed border-gray-200 rounded-xl bg-white space-y-3">
                    <h3 className="text-xs font-bold uppercase text-amber-600 tracking-wider">📞 Data Tambahan (Opsional)</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">Email</label>
                            <input 
                                type="email" name="email"
                                value={formData.email} onChange={handleChange}
                                placeholder="contoh@gmail.com"
                                className={`w-full p-2 border bg-gray-50/30 rounded-lg text-xs outline-none ${errorValidation.email ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#053E2E]'}`}
                            />
                            {errorValidation.email && (
                                <span className="text-[10px] text-red-500 font-semibold mt-0.5 block">❌ {errorValidation.email[0]}</span>
                            )}
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">No. Handphone / WhatsApp</label>
                            <input 
                                type="text" name="no_hp"
                                value={formData.no_hp} onChange={handleChange}
                                placeholder="Contoh: 081234567xx"
                                className="w-full p-2 border border-gray-200 bg-gray-50/30 rounded-lg text-xs outline-none focus:border-[#053E2E]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">Alamat Rumah</label>
                        <textarea 
                            name="alamat" rows="2"
                            value={formData.alamat} onChange={handleChange}
                            placeholder="Tuliskan alamat lengkap jalan, nomor rumah, kota..."
                            className="w-full p-2 border border-gray-200 bg-gray-50/30 rounded-lg text-xs outline-none focus:border-[#053E2E] resize-none"
                        ></textarea>
                    </div>
                </div>

                {/* Tombol Aksi Akhir */}
                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                    <button 
                        type="button" 
                        onClick={() => navigate('/admin/pengguna')} 
                        className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors"
                        disabled={loading}
                    >
                        Batal
                    </button>
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="px-6 py-2 bg-[#053E2E] text-white rounded-xl text-xs font-bold shadow-sm hover:bg-[#043326] transition-all disabled:bg-gray-300"
                    >
                        {loading ? 'Menyimpan...' : '🚀 Daftarkan Akun Baru'}
                    </button>
                </div>

            </form>
        </div>
    );
}