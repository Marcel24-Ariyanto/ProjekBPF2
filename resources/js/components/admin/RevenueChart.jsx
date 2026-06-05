import React from 'react';

export default function RevenueChart({ data = [], loading }) {
    // Menghitung akumulasi total pendapatan seluruh tanggal di bulan ini secara dinamis
    const totalPendapatanBulanIni = data.reduce((acc, item) => acc + (Number(item.total) || 0), 0);

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-full">
            {/* Bagian Atas: Judul dan Label Total Pendapatan Akumulatif */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <div>
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                        Penghasilan Perhari Bulan Ini
                    </h3>
                    <p className="text-[11px] text-gray-400 mt-0.5">*Representasi grafik harian bulan berjalan</p>
                </div>
                
                {/* Label Informasi Total Akumulatif */}
                <div className="bg-[#07694C]/10 border border-[#07694C]/20 px-4 py-2 rounded-xl text-right">
                    <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        Total Bulan Ini
                    </span>
                    <span className="text-lg font-black text-[#07694C]">
                        {loading ? "Rp ..." : `Rp ${totalPendapatanBulanIni.toLocaleString('id-ID')}`}
                    </span>
                </div>
            </div>
            
            {/* Wadah Utama Grafik dan Label Tanggal */}
            <div className="flex-1 flex flex-col justify-end">
                <div className="h-48 w-full bg-gradient-to-t from-gray-50 to-white rounded-xl border border-dashed border-gray-200 flex items-end justify-between p-2 relative">
                    {loading ? (
                        <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-400 font-semibold">
                            Memuat data grafik...
                        </div>
                    ) : data.length === 0 ? (
                        <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-400 font-semibold">
                            Belum ada data pendapatan bulan ini.
                        </div>
                    ) : (
                        data.map((item, i) => (
                            <div 
                                key={i} 
                                className="w-[2.5%] flex flex-col justify-end h-full group relative cursor-pointer"
                            >
                                {/* Batang Grafik Vertikal */}
                                <div 
                                    className="w-full bg-[#07694C]/20 group-hover:bg-[#07694C] rounded-t transition-all"
                                    style={{ height: `${item.persentase || 0}%` }}
                                />

                                {/* Angka Tanggal di Bawah Batang */}
                                <span className="absolute top-[102%] left-1/2 -translate-x-1/2 text-[9px] font-bold text-gray-400 group-hover:text-[#07694C] transition-colors">
                                    {/* Di HP (Layar Kecil): Hanya muncul angka ganjil agar tidak tabrakan */}
                                    <span className="md:hidden">
                                        {item.tanggal % 2 !== 0 ? item.tanggal : ''}
                                    </span>
                                    {/* Di Laptop / Desktop: Semua angka tanggal (Ganjil & Genap) muncul penuh */}
                                    <span className="hidden md:block">
                                        {item.tanggal}
                                    </span>
                                </span>

                                {/* Tooltip Hover Info Nominal (Muncul saat batang didekati cursor) */}
                                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-gray-800 text-white text-[9px] rounded px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap z-10 shadow-md">
                                    Tgl {item.tanggal}: Rp {Number(item.total).toLocaleString('id-ID')}
                                </span>
                            </div>
                        ))
                    )}
                </div>
                
                {/* Spacer bawah tipis memberi ruang agar teks angka tanggal tidak terpotong */}
                <div className="h-4" />
            </div>
        </div>
    );
}