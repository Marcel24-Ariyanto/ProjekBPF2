import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function EditLapangan() {
    const navigate = useNavigate();
    const { id } = useParams(); // Mengambil ID lapangan dari URL router

    // State untuk data form
    const [formData, setFormData] = useState({
        nama_lapangan: '',
        harga_per_jam: '',
        status: 'Aktif'
    });
    
    const [loading, setLoading] = useState(false);
    const [fetchingData, setFetchingData] = useState(true);

    // Ambil detail data lapangan berdasarkan ID saat halaman dimuat
    useEffect(() => {
        const fetchDetailLapangan = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            setFetchingData(true);
            try {
                const response = await fetch(`http://127.0.0.1:8000/api/lapangan/${id}`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.status === 401) {
                    localStorage.removeItem('token');
                    alert("Sesi Anda telah berakhir. Silakan login kembali.");
                    navigate('/login');
                    return;
                }

                const result = await response.json();
                if (response.ok && result.success) {
                    // Isi form dengan data lama dari database
                    setFormData({
                        nama_lapangan: result.data.nama_lapangan || '',
                        harga_per_jam: result.data.harga_per_jam || '',
                        status: result.data.status || 'Aktif'
                    });
                } else {
                    alert(result.message || "Gagal mengambil detail data lapangan.");
                    navigate('/admin/lapangan');
                }
            } catch (error) {
                console.error("Error fetching detail:", error);
                alert("Tidak dapat terhubung ke server Laravel.");
                navigate('/admin/lapangan');
            } finally {
                setFetchingData(false);
            }
        };

        if (id) {
            fetchDetailLapangan();
        }
    }, [id, navigate]);

    // Handler perubahan input
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Handler submit untuk update data (PUT)
    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/login');
            return;
        }

        if (!formData.nama_lapangan.trim() || !formData.harga_per_jam) {
            alert("Harap isi semua field yang wajib!");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/lapangan/${id}`, {
                method: 'PUT',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    nama_lapangan: formData.nama_lapangan,
                    harga_per_jam: parseFloat(formData.harga_per_jam),
                    status: formData.status
                })
            });

            if (response.status === 401) {
                localStorage.removeItem('token');
                alert("Sesi Anda telah berakhir. Silakan login kembali.");
                navigate('/login');
                return;
            }

            const result = await response.json();

            if (response.ok && result.success) {
                alert("Data lapangan berhasil diperbarui!");
                navigate('/admin/lapangan'); // Kembali ke tabel utama
            } else {
                alert(result.message || "Gagal memperbarui data lapangan.");
            }
        } catch (error) {
            console.error("Error updating form:", error);
            alert("Terjadi kesalahan koneksi ke server Laravel.");
        } finally {
            setLoading(false);
        }
    };

    // Tampilan Loading saat mengambil data dari database Laravel
    if (fetchingData) {
        return (
            <div className="bg-white p-12 text-center text-xs text-gray-400 font-semibold rounded-xl border border-gray-100 shadow-sm">
                🔄 Sedang memuat data detail lapangan dari server...
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* HEADER HALAMAN */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                    <h1 className="text-[#053E2E] md:text-3xl text-2xl font-black uppercase tracking-wide">
                        ✏️ Edit Lapangan
                    </h1>
                    <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">
                        Ubah informasi data infrastruktur, harga sewa, dan status operasional (ID: {id})
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => navigate('/admin/lapangan')}
                    className="text-xs font-bold text-gray-500 hover:text-[#053E2E] bg-gray-100 hover:bg-gray-200/70 px-4 py-2 rounded-lg transition-colors"
                >
                    ◀ Kembali
                </button>
            </div>

            {/* FORM CARD */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-5">
                    
                    {/* INPUT NAMA LAPANGAN */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-black uppercase tracking-wide text-gray-500 block">
                            Nama Lapangan <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="nama_lapangan"
                            placeholder="Contoh: Lapangan Utama A"
                            value={formData.nama_lapangan}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-xs outline-none focus:border-[#053E2E] font-medium"
                        />
                    </div>

                    {/* INPUT HARGA PER JAM */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-black uppercase tracking-wide text-gray-500 block">
                            Harga per Jam (Rp) <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-xs font-bold text-gray-400">Rp</span>
                            <input
                                type="number"
                                name="harga_per_jam"
                                placeholder="Contoh: 75000"
                                value={formData.harga_per_jam}
                                onChange={handleChange}
                                required
                                min="0"
                                className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-xs outline-none focus:border-[#053E2E] font-bold text-gray-700"
                            />
                        </div>
                    </div>

                    {/* SELECT STATUS OPERASIONAL */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-black uppercase tracking-wide text-gray-500 block">
                            Status Operasional <span className="text-rose-500">*</span>
                        </label>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="w-full p-2.5 border border-gray-200 bg-gray-50/50 rounded-lg text-xs font-bold text-gray-700 outline-none focus:border-[#053E2E]"
                        >
                            <option value="Aktif">🟢 Aktif / Tersedia</option>
                            <option value="Perbaikan">🛠️ Perbaikan / Maintenance</option>
                            <option value="Non-Aktif">🔴 Non-Aktif</option>
                        </select>
                    </div>

                    {/* TOMBOL AKSI */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-50">
                        <button
                            type="button"
                            onClick={() => navigate('/admin/lapangan')}
                            className="px-5 py-2.5 text-xs font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition-colors"
                            disabled={loading}
                        >
                            Batal
                        </button>
                        
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-[#053E2E] text-white hover:bg-[#03291F] px-6 py-2.5 rounded-xl text-xs font-black tracking-wide shadow-sm transition-all text-center disabled:opacity-50 flex items-center gap-1.5"
                        >
                            {loading ? (
                                <>🔄 Memperbarui...</>
                            ) : (
                                <>💾 Perbarui Data Lapangan</>
                            )}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}