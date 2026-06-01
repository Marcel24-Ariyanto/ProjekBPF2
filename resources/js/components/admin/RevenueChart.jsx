// src/components/admin/RevenueChart.jsx
import React from 'react';

export default function RevenueChart() {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-4">Penghasilan Perhari Bulan Ini</h3>
            {/* Simulasi area grafik */}
            <div className="h-48 w-full bg-gradient-to-t from-gray-50 to-white rounded-xl border border-dashed border-gray-200 flex items-end justify-between p-2">
                {/* Dummy bar vertikal representasi chart */}
                {[40, 20, 60, 80, 50, 90, 70, 45, 60, 100, 30, 55, 75].map((val, i) => (
                    <div key={i} className="w-[6%] bg-[#07694C]/20 hover:bg-[#07694C] rounded-t transition-all" style={{ height: `${val}%` }}></div>
                ))}
            </div>
            <p className="text-right text-[10px] text-gray-400 mt-2">*Representasi grafik harian 1-31 Jan</p>
        </div>
    );
}

// src/components/admin/StatusChart.jsx
