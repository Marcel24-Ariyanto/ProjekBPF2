import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// ==========================================
// 1. KOMPONEN: FinancialStatCard (Kartu Keuangan)
// ==========================================
function FinancialStatCard({ title, value, subtext, icon, iconBg, textColor = "text-gray-800" }) {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between h-full">
            <div className="min-w-0">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</p>
                <h3 className={`text-xl md:text-2xl font-black mt-1 truncate ${textColor}`}>{value}</h3>
                <p className="text-xs text-gray-500 mt-1 truncate">{subtext}</p>
            </div>
            <div className={`p-4 rounded-xl text-2xl shrink-0 ${iconBg}`}>
                {icon}
            </div>
        </div>
    );
}

// ==========================================
// 2. KOMPONEN: JenisPembayaranChart (Analisis Transfer vs Cash)
// ==========================================
function JenisPembayaranChart({ data, loading }) {
    const total = data?.total_transaksi || 0;
    const cashCount = data?.cash_count || 0;
    const transferCount = data?.transfer_count || 0;

    const pctCash = total > 0 ? Math.round((cashCount / total) * 100) : 0;
    const pctTransfer = total > 0 ? Math.round((transferCount / total) * 100) : 0;

    const dynamicGradient = {
        background: total > 0 
            ? `conic-gradient(#10B981 0% ${pctCash}%, #3B82F6 ${pctCash}% 100%)`
            : `#E5E7EB`
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-full">
            <div>
                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Jenis Pembayaran</h3>
                <p className="text-xs text-gray-400 mt-0.5">Proporsi penggunaan Cash vs Transfer</p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 flex-1 mt-4">
                {/* Lingkaran Donut Chart */}
                <div 
                    className="w-24 h-24 rounded-full flex items-center justify-center shrink-0 shadow-xs relative"
                    style={dynamicGradient}
                >
                    <div className="w-16 h-16 bg-white rounded-full flex flex-col items-center justify-center shadow-xs">
                        <span className="text-lg font-black text-gray-800">{loading ? '...' : total}</span>
                        <span className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">Total</span>
                    </div>
                </div>

                {/* Indikator Data */}
                <div className="space-y-2 text-xs font-bold text-gray-600 w-full sm:w-auto flex-1">
                    <div className="flex items-center justify-between gap-2 bg-emerald-50/50 px-3 py-1.5 rounded-xl border border-emerald-100/50">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <div className="w-2.5 h-2.5 rounded bg-emerald-500 shrink-0"/>
                            <span className="text-gray-500 truncate">Cash</span>
                        </div>
                        <span className="text-emerald-600 font-black">{pctCash}%</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-blue-50/50 px-3 py-1.5 rounded-xl border border-blue-100/50">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <div className="w-2.5 h-2.5 rounded bg-blue-500 shrink-0"/>
                            <span className="text-gray-500 truncate">Transfer</span>
                        </div>
                        <span className="text-blue-600 font-black">{pctTransfer}%</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ==========================================
// 3. KOMPONEN: FinancialTable (Jurnal Umum Kas)
// ==========================================
function FinancialTable({ data, loading }) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Buku Jurnal Pendapatan GOR</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Rincian pencatatan kas masuk berdasarkan entitas tabel reservasi</p>
                </div>
                <button 
                    onClick={() => window.print()} 
                    className="bg-[#053E2E] text-[#FFD56A] px-4 py-2 rounded-xl text-xs font-bold shadow hover:bg-[#042F23] transition print:hidden"
                >
                    🖨️ Cetak Jurnal Fisik
                </button>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                        <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-gray-100">
                            <th className="p-4">ID Reservasi</th>
                            <th className="p-4">Tanggal Main</th>
                            <th className="p-4">Customer (ID User)</th>
                            <th className="p-4">Lapangan (ID Lapangan)</th>
                            <th className="p-4">Jenis</th>
                            <th className="p-4">Status Bayar</th>
                            <th className="p-4 text-right">Total Harga</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm font-medium text-gray-600">
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="p-4 text-center text-gray-400">Sedang memproses laporan arus kas...</td>
                            </tr>
                        ) : data.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="p-4 text-center text-gray-400">Belum ada rekaman data transaksi pada periode ini.</td>
                            </tr>
                        ) : (
                            data.map((row) => (
                                <tr key={row.id_reservasi} className="hover:bg-gray-50/50 transition">
                                    <td className="p-4 text-xs font-mono text-gray-400">#RES-{row.id_reservasi}</td>
                                    <td className="p-4 text-xs">
                                        {row.tanggal_main ? new Date(row.tanggal_main).toLocaleDateString('id-ID', {
                                            year: 'numeric', month: 'short', day: 'numeric'
                                        }) : "-"}
                                    </td>
                                    <td className="p-4 text-gray-700 font-bold">
                                        {row.user?.name || row.user?.nama_lengkap || `ID User: ${row.id_user}`}
                                    </td>
                                    <td className="p-4 text-gray-600">
                                        {row.lapangan?.nama_lapangan || `ID Lapangan: ${row.id_lapangan}`}
                                    </td>
                                    <td className="p-4">
                                        <span className={`text-[11px] px-2 py-0.5 rounded-md font-bold ${
                                            row.jenis_pembayaran === 'Transfer' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                                        }`}>
                                            {row.jenis_pembayaran}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                                            row.status_pembayaran === 'Lunas' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                        }`}>
                                            {row.status_pembayaran}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right font-black text-gray-800">
                                        Rp {Number(row.total_harga || 0).toLocaleString('id-ID')}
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

// ==========================================
// 4. KOMPONEN UTAMA: FinancialReport
// ==========================================
export default function FinancialReport() {
    const navigate = useNavigate();
    
    const [reportData, setReportData] = useState({
        summary: {
            pendapatan_lunas: 0,
            piutang_belum_bayar: 0,
            omset_kotor: 0,
            transaksi_batal_tolak: 0
        },
        payment_ratio: {
            cash_count: 0,
            transfer_count: 0,
            total_transaksi: 0
        },
        jurnal_transaksi: []
    });
    
    const [loading, setLoading] = useState(true);
    const [filterBulan, setFilterBulan] = useState(new Date().getMonth() + 1);

    useEffect(() => {
        const fetchFinancialData = async () => {
            setLoading(true);
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const response = await fetch(`http://127.0.0.1:8000/api/admin/financial-report?bulan=${filterBulan}`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }

                const result = await response.json();
                if (response.ok && result.success) {
                    setReportData(result.data);
                }
            } catch (error) {
                console.error("Gagal memuat rekap akuntansi tabel reservasi:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFinancialData();
    }, [navigate, filterBulan]);

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(number);
    };

    return (
        <div className="w-full">
            {/* Header Judul Komponen */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-gray-200 pb-5">
                <div>
                    <h1 className="text-[#053E2E] text-2xl md:text-3xl font-black uppercase tracking-wide">Laporan Buku Besar Keuangan</h1>
                    <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Sinkronisasi Murni Entitas Tabel Reservasi</p>
                </div>
                
                {/* Filter Bulan Akuntansi */}
                <div className="print:hidden flex items-center gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Periode Laporan:</label>
                    <select 
                        value={filterBulan} 
                        onChange={(e) => setFilterBulan(e.target.value)}
                        className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-sm font-semibold text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#07694C]"
                    >
                        <option value="1">Januari</option>
                        <option value="2">Februari</option>
                        <option value="3">Maret</option>
                        <option value="4">April</option>
                        <option value="5">Mei</option>
                        <option value="6">Juni</option>
                        <option value="7">Juli</option>
                        <option value="8">Agustus</option>
                        <option value="9">September</option>
                        <option value="10">Oktober</option>
                        <option value="11">November</option>
                        <option value="12">Desember</option>
                    </select>
                </div>
            </div>

            {/* BARIS UTAMA STATISTIK (Sistem Grid 3 Kolom Seimbang) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                {/* Baris 1 - Kiri: Kas Masuk */}
                <FinancialStatCard 
                    title="Kas Masuk (Lunas)" 
                    value={loading ? "..." : formatRupiah(reportData.summary.pendapatan_lunas)} 
                    subtext="Uang kas masuk yang aman diterima"
                    icon="💵" 
                    iconBg="bg-green-50 text-green-600"
                    textColor="text-green-600"
                />

                {/* Baris 1 - Tengah: Piutang Dagang */}
                <FinancialStatCard 
                    title="Piutang Dagang" 
                    value={loading ? "..." : formatRupiah(reportData.summary.piutang_belum_bayar)} 
                    subtext="Booking aktif yang belum dibayar"
                    icon="⏳" 
                    iconBg="bg-amber-50 text-amber-600"
                    textColor="text-amber-600"
                />

                {/* Baris 1 - Kanan: JenisPembayaranChart (Memakan 2 Baris ke Bawah) */}
                <div className="md:col-span-2 lg:col-span-1 row-span-2">
                    <JenisPembayaranChart data={reportData.payment_ratio} loading={loading} />
                </div>

                {/* Baris 2 - Kiri: Omset Akumulasi */}
                <FinancialStatCard 
                    title="Omset Akumulasi" 
                    value={loading ? "..." : formatRupiah(reportData.summary.omset_kotor)} 
                    subtext="Total seluruh nominal booking"
                    icon="📊" 
                    iconBg="bg-blue-50 text-blue-600"
                />

                {/* Baris 2 - Tengah: Potensi Rugi Void */}
                <FinancialStatCard 
                    title="Potensi Rugi Void" 
                    value={loading ? "..." : formatRupiah(reportData.summary.transaksi_batal_tolak)} 
                    subtext="Nominal dari booking batal/ditolak"
                    icon="📉" 
                    iconBg="bg-red-50 text-red-500"
                    textColor="text-red-500"
                />
            </div>

            {/* JURNAL BUKU BESAR */}
            <div className="mb-4">
                <FinancialTable data={reportData.jurnal_transaksi} loading={loading} />
            </div>
        </div>
    );
}