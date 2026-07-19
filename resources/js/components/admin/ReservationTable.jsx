import React from 'react';

export default function ReservationTable({ data = [], loading }) {
    // Fungsi pembantu untuk mengonfigurasi variasi warna badge status
    const getStatusStyle = (status) => {
        switch (String(status).toLowerCase()) {
            case 'disetujui':
            case 'tersedia':
            case 'success':
            case 'lunas':
                return 'bg-green-100 text-green-700';
            case 'pending':
            case 'proses':
            case 'diproses':
            case 'belum lunas':
                return 'bg-amber-100 text-amber-700';
            case 'dibatalkan':
            case 'ditolak':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Daftar Reservasi Hari Ini</h3>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                        <tr className="bg-[#053E2E] text-[#FFD56A] text-xs font-bold uppercase tracking-wider border-b border-gray-100">
                            <th className="p-4">Tanggal Main</th>
                            <th className="p-4">ID / Lapangan</th>
                            <th className="p-4">Jam Main</th>
                            <th className="p-4">Customer</th>
                            <th className="p-4">Status Reservasi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm font-medium text-gray-600">
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="p-4 text-center text-gray-400">Sedang memuat data reservasi...</td>
                            </tr>
                        ) : data.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-gray-400 text-xs font-semibold">
                                    Belum ada reservasi masuk hari ini.
                                </td>
                            </tr>
                        ) : (
                            data.map((row, index) => (
                                <tr key={row.id_reservasi || row.id || index} className="hover:bg-gray-50/70 transition">
                                    {/* 1. Tanggal Main */}
                                    <td className="p-4 text-gray-400 text-xs">
                                        {row.tanggal_main ? new Date(row.tanggal_main).toLocaleDateString('id-ID', {
                                            year: 'numeric', month: 'short', day: 'numeric'
                                        }) : "-"}
                                    </td>
                                    
                                    {/* 2. ID Reservasi & Nama/ID Lapangan */}
                                    <td className="p-4">
                                        <span className="text-xs font-mono text-gray-400 block">#RES-{row.id_reservasi || row.id}</span>
                                        <span className="text-gray-800 font-bold">
                                            {row.lapangan?.nama_lapangan || `Lapangan ${row.id_lapangan}`}
                                        </span>
                                    </td>
                                    
                                    {/* 3. Waktu/Jam Main */}
                                    <td className="p-4 text-xs font-semibold text-gray-700">
                                        {row.jam_mulai ? `${row.jam_mulai.substring(0, 5)} - ${row.jam_akhir ? row.jam_akhir.substring(0, 5) : row.jam_selesai?.substring(0, 5)}` : "-"}
                                    </td>
                                    
                                    {/* 4. Nama Customer */}
                                    <td className="p-4 text-gray-700 font-bold">
                                        {row.nama_pemesan || row.user?.name || row.user?.nama_lengkap || `User ID: ${row.id_user}`}
                                    </td>
                                    
                                    {/* 5. Status Reservasi / Pembayaran */}
                                    <td className="p-4">
                                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${getStatusStyle(row.status_reservasi || row.status)}`}>
                                            {row.status_reservasi || row.status || 'Diproses'}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}