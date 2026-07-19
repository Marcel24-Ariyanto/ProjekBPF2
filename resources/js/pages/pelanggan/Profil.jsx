import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProfilPelanggan() {
    const navigate = useNavigate();

    // State untuk data profil pelanggan
    const [formData, setFormData] = useState({
        id: '',
        nama_lengkap: '',
        username: '',
        email: '',
        no_hp: '',
        alamat: '',
        role: 'pelanggan',
        password: '' // Diisi hanya jika ingin ganti password
    });

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [errorValidation, setErrorValidation] = useState({});
    const [isEditing, setIsEditing] = useState(false); // Mode baca atau mode edit

    // 1. Ambil data profil diri sendiri saat komponen dimuat
    useEffect(() => {
        const fetchProfileData = async () => {
            const token = localStorage.getItem('token');
            
            if (!token) {
                setLoading(false);
                navigate('/login');
                return;
            }

            try {
                // Mengambil data profil berdasarkan token aktif
                const response = await fetch('http://localhost:8000/api/user/profil', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });

                if (response.status === 401) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    alert("Sesi Anda telah berakhir. Silakan login kembali.");
                    navigate('/login');
                    return;
                }

                const result = await response.json();

                if (response.ok) {
                    const userData = result.data || result;
                    setFormData({
                        id: userData.id || '',
                        nama_lengkap: userData.nama_lengkap || '',
                        username: userData.username || '',
                        email: userData.email || '',
                        no_hp: userData.no_hp || '',
                        alamat: userData.alamat || '',
                        role: userData.role || 'pelanggan',
                        password: '' 
                    });
                } else {
                    alert(result.message || "Gagal memuat profil.");
                }
            } catch (error) {
                console.error("Error fetching profile:", error);
                alert("Terjadi kesalahan koneksi ke server.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfileData();
    }, [navigate]);

    // 2. Handle perubahan input form
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // 3. Submit pembaruan data profil ke Laravel
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrorValidation({});

        try {
            const token = localStorage.getItem('token');
            
            // REVISI SINKRONISASI: Menuju endpoint route token Laravel updateProfil
            const response = await fetch('http://localhost:8000/api/user/update', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                alert("Profil Anda berhasil diperbarui!");
                setIsEditing(false); // Kembalikan ke mode view

                // SINKRONISASI DATA LOCALSTORAGE
                const userData = result.data || result;
                const updatedUserObj = {
                    id: userData.id,
                    username: userData.username,
                    nama_lengkap: userData.nama_lengkap,
                    role: userData.role,
                    email: userData.email
                };
                localStorage.setItem('user', JSON.stringify(updatedUserObj));
                
                // Tembakkan event sinyal agar layout/sidebar ikut terupdate otomatis
                window.dispatchEvent(new Event('local-storage-update'));

            } else if (response.status === 422) {
                setErrorValidation(result.errors || {});
            } else {
                alert(result.message || "Gagal memperbarui profil");
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            alert("Terjadi kesalahan sistem saat menyimpan data");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-gray-500 font-medium text-xs">🔄 Memuat profil Anda...</p>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto p-4 space-y-6">
            {/* HEADER HALAMAN */}
            <div className="flex flex-row items-center justify-between border-b pb-4">
                <div>
                    <h1 className="text-[#053E2E] md:text-2xl text-xl font-black uppercase tracking-wide">Profil Saya</h1>
                    <p className="text-xs text-gray-500 font-semibold mt-0.5">Kelola informasi data diri dan keamanan akun Anda</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-green-50 text-green-600 uppercase tracking-wider">
                    🟢 Member {formData.role}
                </span>
            </div>

            {/* KONTEN UTAMA */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                {/* Banner Mini Estetik */}
                <div className="bg-[#053E2E] h-24 w-full p-4 flex items-end">
                    <div className="w-16 h-16 rounded-full bg-[#FFD56A] border-4 border-white flex items-center justify-center text-2xl shadow-sm translate-y-6">
                        👤
                    </div>
                </div>

                {/* Form Data Diri */}
                <form onSubmit={handleSubmit} className="p-6 pt-10 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Nama Lengkap */}
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Nama Lengkap</label>
                            <input 
                                type="text"
                                name="nama_lengkap"
                                value={formData.nama_lengkap}
                                onChange={handleChange}
                                disabled={!isEditing}
                                className={`w-full px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 ${
                                    !isEditing ? 'bg-gray-50 text-gray-500 border-gray-200' : 
                                    errorValidation.nama_lengkap ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-emerald-100 focus:border-[#053E2E]'
                                }`}
                                required
                            />
                            {errorValidation.nama_lengkap && <p className="text-xs text-red-500 mt-1">{errorValidation.nama_lengkap[0]}</p>}
                        </div>

                        {/* Username */}
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Username</label>
                            <input 
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                disabled={!isEditing}
                                className={`w-full px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 ${
                                    !isEditing ? 'bg-gray-50 text-gray-500 border-gray-200' : 
                                    errorValidation.username ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-emerald-100 focus:border-[#053E2E]'
                                }`}
                                required
                            />
                            {errorValidation.username && <p className="text-xs text-red-500 mt-1">{errorValidation.username[0]}</p>}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Email</label>
                            <input 
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                disabled={!isEditing}
                                className={`w-full px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 ${
                                    !isEditing ? 'bg-gray-50 text-gray-500 border-gray-200' : 
                                    errorValidation.email ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-emerald-100 focus:border-[#053E2E]'
                                }`}
                            />
                            {errorValidation.email && <p className="text-xs text-red-500 mt-1">{errorValidation.email[0]}</p>}
                        </div>

                        {/* No HP */}
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">No. Handphone</label>
                            <input 
                                type="text"
                                name="no_hp"
                                value={formData.no_hp}
                                onChange={handleChange}
                                disabled={!isEditing}
                                className={`w-full px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 ${
                                    !isEditing ? 'bg-gray-50 text-gray-500 border-gray-200' : 'border-gray-300 focus:ring-emerald-100 focus:border-[#053E2E]'
                                }`}
                                placeholder="08xxxxxxxxxx"
                            />
                        </div>
                    </div>

                    {/* Alamat */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Alamat Rumah</label>
                        <textarea 
                            name="alamat"
                            value={formData.alamat}
                            onChange={handleChange}
                            disabled={!isEditing}
                            rows="3"
                            className={`w-full px-3 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 ${
                                !isEditing ? 'bg-gray-50 text-gray-500 border-gray-200' : 'border-gray-300 focus:ring-emerald-100 focus:border-[#053E2E]'
                            }`}
                            placeholder="Tulis alamat lengkap Anda di sini..."
                        />
                    </div>

                    {/* Password - Hanya Muncul Saat Mode Edit */}
                    {isEditing && (
                        <div className="pt-2 border-t border-gray-100">
                            <label className="block text-xs font-bold text-red-600 uppercase mb-1">Ganti Password (Opsional)</label>
                            <input 
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full md:w-1/2 px-3 py-2 border border-gray-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-100 focus:border-red-500"
                                placeholder="Kosongkan jika tidak ingin mengubah password"
                            />
                        </div>
                    )}

                    {/* TOMBOL AKSI */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        {!isEditing ? (
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="bg-[#FFD56A] text-[#053E2E] hover:bg-[#f3ca5c] px-5 py-2 rounded-xl text-xs font-black tracking-wide shadow-sm transition-all"
                            >
                                ✏️ Edit Profil Saya
                            </button>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsEditing(false);
                                        setErrorValidation({});
                                    }}
                                    disabled={submitting}
                                    className="px-5 py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl text-xs font-bold transition-all"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-[#053E2E] text-white hover:bg-[#043326] px-5 py-2 rounded-xl text-xs font-black tracking-wide shadow-sm transition-all disabled:opacity-50"
                                >
                                    {submitting ? '💾 Menyimpan...' : '💾 Simpan Perubahan'}
                                </button>
                            </>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}