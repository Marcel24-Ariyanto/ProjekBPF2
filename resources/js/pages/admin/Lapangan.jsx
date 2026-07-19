import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Lapangan() {
    const navigate = useNavigate();
    
    // State Utama
    const [courts, setCourts] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Fungsi Ambil Data Lapangan (Tanpa Parameter Search & Status)
    const fetchCourts = useCallback(async () => {
        const token = localStorage.getItem('token');
        
        if (!token) {
            setLoading(false);
            navigate('/login');
            return;
        }

        setLoading(true);
        try {
            // URL API bersih tanpa query string pencarian/filter
            const url = `http://127.0.0.1:8000/api/lapangan`;

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.status === 401) {
                localStorage.removeItem('token');
                alert("Sesi Anda telah berakhir atau tidak sah. Silakan login kembali.");
                navigate('/login');
                return;
            }

            const result = await response.json();
            
            if (response.ok && result.success) {
                setCourts(Array.isArray(result.data) ? result.data : result.data.data || []); 
            } else {
                alert(result.message || "Gagal mengambil data lapangan dari server.");
            }
        } catch (error) {
            console.error("Error koneksi API:", error);
            alert("Tidak dapat terhubung ke server Laravel.");
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    // 2. Efek Pengambil Data Utama (Hanya dipicu saat komponen pertama kali dimuat)
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login'); 
            return;
        }

        fetchCourts();
    }, [fetchCourts, navigate]);

    const handleEdit = (court) => {
        const id_lapangan = court.id_lapangan || court.id;
        navigate(`/admin/lapangan/edit/${id_lapangan}`);
    };

    // Fungsi Pembantu untuk menentukan warna Badge Status
    const getStatusBadgeClass = (status) => {
        if (status === 'Aktif' || status === 'Tersedia') {
            return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
        } else if (status === 'Perbaikan' || status === 'Maintenance') {
            return 'bg-rose-100 text-rose-800 border border-rose-200';
        } else {
            return 'bg-gray-100 text-gray-800 border border-gray-200';
        }
    };

    // Fungsi Pembantu untuk menentukan emoji Status
    const getStatusEmoji = (status) => {
        if (status === 'Aktif' || status === 'Tersedia') return '🟢 ';
        if (status === 'Perbaikan' || status === 'Maintenance') return '🛠️ ';
        return '🔴 ';
    };

    return (
        <div className="space-y-6">
            {/* HEADER HALAMAN */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-[#053E2E] md:text-3xl text-2xl font-black uppercase tracking-wide">Data Lapangan GOR</h1>
                    <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Kelola informasi infrastruktur, tarif per jam, dan status operasional lapangan</p>
                </div>
                <button 
                    onClick={() => navigate('/admin/lapangan/tambah')}
                    className="bg-[#FFD56A] text-[#053E2E] hover:bg-[#f3ca5c] px-5 py-2.5 rounded-xl text-xs font-black tracking-wide shadow-sm transition-all text-center shrink-0"
                >
                    ➕ Tambah Lapangan Baru
                </button>
                
            </div>

            {/* KONTEN UTAMA */}
            {loading ? (
                <div className="bg-white p-12 text-center text-xs text-gray-400 font-semibold rounded-xl border border-gray-100 shadow-sm">
                    🔄 Memuat data lapangan dari database...
                </div>
            ) : (
                <>
                    {/* A. Tampilan List Card - Mobile */}
                    <div className="block sm:hidden space-y-2.5">
                        {courts.length === 0 ? (
                            <div className="bg-white p-6 text-center text-xs text-gray-400 italic rounded-xl border border-gray-100">Data lapangan tidak ditemukan.</div>
                        ) : (
                            courts.map((court) => (
                                <div key={court.id_lapangan || court.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm space-y-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] bg-gray-100 text-gray-600 font-bold px-1.5 py-0.5 rounded mr-1.5">
                                                ID-{court.id_lapangan || court.id}
                                            </span>
                                            <h4 className="font-bold text-gray-800 text-sm mt-1">{court.nama_lapangan}</h4>
                                        </div>
                                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${getStatusBadgeClass(court.status)}`}>
                                            {getStatusEmoji(court.status)}{court.status}
                                        </span>
                                    </div>
                                    
                                    <div className="text-[11px] text-gray-500 pt-1 border-t border-gray-50 flex justify-between items-center">
                                        <span>Tarif per Jam:</span>
                                        <span className="font-extrabold text-gray-800">
                                            Rp {parseFloat(court.harga_per_jam).toLocaleString('id-ID')}
                                        </span>
                                    </div>

                                    <div className="flex justify-end pt-1.5 border-t border-gray-50 text-[11px] font-bold">
                                        <button 
                                            onClick={() => handleEdit(court)} 
                                            className="px-4 py-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                                        >
                                            ✏️ Edit Lapangan
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* B. Tampilan Tabel Desktop */}
                    <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-xs font-bold uppercase tracking-wider">
                                    <th className="p-3.5">ID Lapangan</th>
                                    <th className="p-3.5">Nama Lapangan</th>
                                    <th className="p-3.5">Harga per Jam</th>
                                    <th className="p-3.5">Status Operasional</th>
                                    <th className="p-3.5 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="text-xs font-semibold text-gray-600 divide-y divide-gray-100">
                                {courts.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="p-8 text-center text-gray-400 italic">Tidak ada data lapangan yang tersedia.</td>
                                    </tr>
                                ) : (
                                    courts.map((court) => (
                                        <tr key={court.id_lapangan || court.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="p-3.5 font-mono text-gray-400">
                                                ID-{court.id_lapangan || court.id}
                                            </td>
                                            <td className="p-3.5 text-gray-800 font-bold text-sm">
                                                {court.nama_lapangan}
                                            </td>
                                            <td className="p-3.5 text-gray-700 font-extrabold text-sm">
                                                Rp {parseFloat(court.harga_per_jam).toLocaleString('id-ID')}
                                            </td>
                                            <td className="p-3.5">
                                                <span className={`px-2.5 py-1 rounded text-[10px] font-extrabold tracking-wide uppercase ${getStatusBadgeClass(court.status)}`}>
                                                    {getStatusEmoji(court.status)}{court.status}
                                                </span>
                                            </td>
                                            <td className="p-3.5 text-center">
                                                <button 
                                                    onClick={() => handleEdit(court)} 
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-bold text-xs" 
                                                    title="Edit Lapangan"
                                                >
                                                    ✏️ Edit
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}