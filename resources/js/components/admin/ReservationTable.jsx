import React from 'react';

export default function ReservationTable() {
    const dummyData = [
        { id: 1, tgl: 'Kamis, 21 Jan 2026', lap: 'Lapangan A', jam: '18:00 - 20:00', cust: 'Nama Shmtin', status: 'Tersedia' },
        { id: 2, tgl: 'Kamis, 21 Jan 2026', lap: 'Lapangan B', jam: '19:00 - 21:00', cust: 'Budi Santoso', status: 'Tersedia' },
    ];

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Daftar Reservasi Hari Ini</h3>
            </div>
            
            {/* Wadah scroll horizontal otomatis untuk kenyamanan tampilan Mobile */}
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
                        {dummyData.map((row) => (
                            <tr key={row.id} className="hover:bg-gray-50/70 transition">
                                <td className="p-4 text-gray-400 text-xs">{row.tgl}</td>
                                <td className="p-4 text-gray-800 font-bold">{row.lap}</td>
                                <td className="p-4">{row.jam}</td>
                                <td className="p-4 text-gray-700">{row.cust}</td>
                                <td className="p-4">
                                    <span className="bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full font-bold">
                                        {row.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}