import React from 'react';

export default function ReservationTable({ data = [], loading }) {
    // Fungsi pembantu untuk mengonfigurasi variasi warna badge status
    const getStatusStyle = (status) => {
        switch (String(status).toLowerCase()) {
            case 'disetujui':
            case 'tersedia':
            case 'success':
                return 'bg-green-100 text-green-700';
            case 'pending':
            case 'proses':
            case 'diproses':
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
                        <tr className="bg-[#053E2E] text-[#FFD56A] text-xs font-bold uppercase tracking-wider">
                            <th className="p-4">Tanggal</th>
                            <th className="p-4">Lapangan</th>
                            <th className="p-4">Jam</th>
                            <th className="p-4">Customer</th>
                            <th className="p-4">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm font-medium text-gray-600">
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-gray-400 text-xs font-semibold">
                                    Sedang menyinkronkan data...
                                </td>
                            </tr>
                        ) : data.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-gray-400 text-xs font-semibold">
                                    Tidak ada riwayat reservasi untuk hari ini.
                                </td>
                            </tr>
                        ) : (
                            data.map((row) => (
                                <tr key={row.id} className="hover:bg-gray-50/70 transition">
                                    <td className="p-4 text-gray-400 text-xs">{row.tanggal_format || row.tanggal}</td>
                                    <td className="p-4 text-gray-800 font-bold">{row.nama_lapangan}</td>
                                    <td className="p-4">{row.jam_mulai} - {row.jam_selesai}</td>
                                    <td className="p-4 text-gray-700">{row.nama_customer}</td>
                                    <td className="p-4">
                                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${getStatusStyle(row.status)}`}>
                                            {row.status}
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