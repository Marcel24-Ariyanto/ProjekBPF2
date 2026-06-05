import React from 'react';

export default function StatusChart({ data, loading }) {
    // Berikan fallback objek jika data belum di-load
    const { diterima = 0, ditolak = 0, diproses = 0, total = 0 } = data || {};

    // Hitung persentase proporsi status
    const pctDiterima = total > 0 ? Math.round((diterima / total) * 100) : 0;
    const pctDitolak = total > 0 ? Math.round((ditolak / total) * 100) : 0;
    const pctDiproses = total > 0 ? Math.round((diproses / total) * 100) : 0;

    // Kalkulasi kalkulasi sudut warna gradien lingkaran
    const stopDiterima = pctDiterima;
    const stopDitolak = stopDiterima + pctDitolak;

    const donutStyle = {
        background: total > 0 
            ? `conic-gradient(#22C55E 0% ${stopDiterima}%, #EF4444 ${stopDiterima}% ${stopDitolak}%, #F59E0B ${stopDitolak}% 100%)`
            : '#E5E7EB' // Warna abu-abu polos jika tidak ada pesanan sama sekali
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-full">
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-4">Status Reservasi Hari Ini</h3>
            
            <div className="flex items-center justify-around gap-4 flex-1">
                {/* Lingkaran Donut Dinamis */}
                <div 
                    className="w-32 h-32 rounded-full flex items-center justify-center shrink-0 shadow-inner relative transition-all duration-500"
                    style={donutStyle}
                >
                    {/* Lubang tengah Donut */}
                    <div className="w-20 h-20 bg-white rounded-full flex flex-col items-center justify-center shadow-md">
                        <span className="text-xl font-black text-gray-800">{loading ? '...' : total}</span>
                        <span className="text-[9px] text-gray-400 font-bold uppercase">Total</span>
                    </div>
                </div>

                {/* Keterangan Indikator */}
                <div className="space-y-2 text-xs font-semibold text-gray-600">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-green-500"/> Diterima ({pctDiterima}%)
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-red-500"/> Ditolak ({pctDitolak}%)
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-amber-500"/> Diproses ({pctDiproses}%)
                    </div>
                </div>
            </div>
        </div>
    );
}