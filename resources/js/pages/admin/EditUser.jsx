import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function EditPengguna() {
    const { id } = useParams(); // Mengambil ID user dari URL browser
    const navigate = useNavigate();

    // State untuk menampung data inputan form
    const [formData, setFormData] = useState({
        nama_lengkap: '',
        username: '',
        email: '',
        no_hp: '',
        alamat: '',
        role: 'pelanggan',
        password: '' // Kosongkan jika tidak ingin mengubah passwordss
    });

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [errorValidation, setErrorValidation] = useState({});

    // 1. Ambil data user lama dari Laravel saat halaman pertama kali dibuka
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:8000/api/users/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                const result = await response.json();

                if (result.success) {
                    // Masukkan data dari database ke form state
                    setFormData({
                        nama_lengkap: result.data.nama_lengkap || '',
                        username: result.data.username || '',
                        email: result.data.email || '',
                        no_hp: result.data.no_hp || '',
                        alamat: result.data.alamat || '',
                        role: result.data.role || 'pelanggan',
                        password: '' // Tetap dikosongkan di awal
                    });
                } else {
                    alert(result.message || "Gagal mengambil data user");
                    navigate('/admin/pengguna');
                }
            } catch (error) {
                console.error("Error fetching user:", error);
                alert("Terjadi kesalahan koneksi ke server");
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [id, navigate]);

    // 2. Fungsi untuk handle perubahan input form
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // 3. Fungsi Submit data ke API Laravel Update
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrorValidation({});

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/api/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok && result.success) {
                alert("Data pengguna berhasil diperbarui!");

                // ============================================================
                // KUNCI SINKRONISASI OTOMATIS KE SIDEBAR ADA DI SINI
                // ============================================================
                const currentLoggedUser = JSON.parse(localStorage.getItem('user'));

                // Cek jika ID yang sedang diedit adalah ID Admin yang sedang login saat ini
                if (currentLoggedUser && currentLoggedUser.id === result.data.id) {
                    
                    // Susun object baru dengan data yang baru saja dikembalikan dari backend Laravel
                    const updatedUserObj = {
                        id: result.data.id,
                        username: result.data.username,
                        nama_lengkap: result.data.nama_lengkap, // <--- Ini nama barunya
                        role: result.data.role,
                        email: result.data.email
                    };

                    // Timpa data user lama di localStorage dengan yang baru
                    localStorage.setItem('user', JSON.stringify(updatedUserObj));

                    // Tembakkan event sinyal kustom agar Sidebar langsung bangun dan update text
                    window.dispatchEvent(new Event('local-storage-update'));
                }
                // ============================================================

                // Kembali ke halaman daftar pengguna
                navigate('/admin/pengguna');

            } else if (response.status === 422) {
                // Tangkap error validasi dari Laravel (misal username/email duplikat)
                setErrorValidation(result.errors || {});
            } else {
                alert(result.message || "Gagal memperbarui data");
            }
        } catch (error) {
            console.error("Error updating user:", error);
            alert("Terjadi kesalahan sistem saat menyimpan data");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <p className="text-gray-500 font-medium">Memuat data pengguna...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:ml-64"> {/* md:ml-64 disesuaikan dengan lebar sidebar Anda */}
            <div className="max-w-2xl bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="mb-6">
                    <h1 className="text-xl font-bold text-gray-800">Edit Data Pengguna</h1>
                    <p className="text-sm text-gray-500">Ubah informasi akun pengguna di bawah ini.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Input Nama Lengkap */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Nama Lengkap</label>
                        <input 
                            type="text"
                            name="nama_lengkap"
                            value={formData.nama_lengkap}
                            onChange={handleChange}
                            className={`w-full px-4 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 ${errorValidation.nama_lengkap ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-emerald-100 focus:border-[#053E2E]'}`}
                            placeholder="Masukkan nama lengkap"
                            required
                        />
                        {errorValidation.nama_lengkap && <p className="text-xs text-red-500 mt-1">{errorValidation.nama_lengkap[0]}</p>}
                    </div>

                    {/* Input Username */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Username</label>
                        <input 
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className={`w-full px-4 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 ${errorValidation.username ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-emerald-100 focus:border-[#053E2E]'}`}
                            placeholder="Masukkan username"
                            required
                        />
                        {errorValidation.username && <p className="text-xs text-red-500 mt-1">{errorValidation.username[0]}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Input Email */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Email (Opsional)</label>
                            <input 
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={`w-full px-4 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 ${errorValidation.email ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-emerald-100 focus:border-[#053E2E]'}`}
                                placeholder="contoh@email.com"
                            />
                            {errorValidation.email && <p className="text-xs text-red-500 mt-1">{errorValidation.email[0]}</p>}
                        </div>

                        {/* Input No HP */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">No. HP (Opsional)</label>
                            <input 
                                type="text"
                                name="no_hp"
                                value={formData.no_hp}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-[#053E2E]"
                                placeholder="08xxxxxxxxxx"
                            />
                        </div>
                    </div>

                    {/* Input Role */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Hak Akses / Role</label>
                        <select 
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-[#053E2E]"
                        >
                            <option value="admin">Admin</option>
                            <option value="pelanggan">Pelanggan</option>
                        </select>
                    </div>

                    {/* Input Password Baru */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Password Baru (Opsional)</label>
                        <input 
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className={`w-full px-4 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 ${errorValidation.password ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-emerald-100 focus:border-[#053E2E]'}`}
                            placeholder="Kosongkan jika tidak ingin mengganti password"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">Isi minimal 6 karakter jika ingin mengganti password akun.</p>
                        {errorValidation.password && <p className="text-xs text-red-500 mt-1">{errorValidation.password[0]}</p>}
                    </div>

                    {/* Input Alamat */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Alamat (Opsional)</label>
                        <textarea 
                            name="alamat"
                            value={formData.alamat}
                            onChange={handleChange}
                            rows="3"
                            className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-[#053E2E]"
                            placeholder="Masukkan alamat lengkap..."
                        ></textarea>
                    </div>

                    {/* Bagian Tombol Aksi */}
                    <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={() => navigate('/admin/pengguna')}
                            className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-5 py-2.5 rounded-xl bg-[#053E2E] text-white text-sm font-semibold hover:bg-[#042e22] transition-colors disabled:opacity-50"
                        >
                            {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}