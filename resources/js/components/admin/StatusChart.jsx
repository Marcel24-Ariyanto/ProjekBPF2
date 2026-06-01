import React from 'react';

export default function StatusChart() {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-4">Status Reservasi Hari Ini</h3>
            
            <div className="flex items-center justify-around gap-4 flex-1">
                {/* Simulasi Lingkaran Donut Chart Menggunakan CSS conic-gradient */}
                <div 
                    className="w-32 h-32 rounded-full flex items-center justify-center shrink-0 shadow-inner relative"
                    style={{
                        background: 'conic-gradient(#22C55E 0% 65%, #EF4444 65% 80%, #F59E0B 80% 100%)'
                    }}
                >
                    {/* Melubangi bagian tengah agar menjadi bentuk Donut */}
                    <div className="w-20 h-20 bg-white rounded-full flex flex-col items-center justify-center shadow-md">
                        <span className="text-xl font-black text-gray-800">37</span>
                        <span className="text-[9px] text-gray-400 font-bold uppercase">Total</span>
                    </div>
                </div>

                {/* Keterangan Warna */}
                <div className="space-y-2 text-xs font-semibold text-gray-600">
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-22C55E bg-green-500"/> Diterima (65%)</div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-EF4444 bg-red-500"/> Ditolak (15%)</div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-F59E0B bg-amber-500"/> Diproses (20%)</div>
                </div>
            </div>
        </div>
    );
}