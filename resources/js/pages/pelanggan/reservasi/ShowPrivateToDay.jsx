import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    CalendarRange, 
    Clock3, 
    Wallet, 
    ArrowLeft, 
    History,
    CheckCircle2, 
    XCircle, 
    AlertCircle,
    Receipt,
    FileText // <-- Ditambahkan ikon baru untuk tombol semua riwayat
} from 'lucide-react';

export default function ShowPrivateToday() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [historyData, setHistoryData] = useState([]);

    useEffect(() => {
        const fetchReservationHistory = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const response = await fetch('http://127.0.0.1:8000/api/ShowReservasiPrivateToDay', {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.status === 401) {  
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    navigate('/login');
                    return;
                }

                const result = await response.json();
                if (response.ok && result.success) {
                    setHistoryData(result.data);
                }

            } catch (error) {
                console.error("Gagal memuat data riwayat reservasi:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReservationHistory();
    }, [navigate]);

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(number || 0);
    };

    const getStatusBadge = (status) => {
        switch (status?.toLowerCase()) {
            case 'disetujui':
            case 'success':
                return (
                    <span className="flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 px-2.5 py-1 rounded-md">
                        <CheckCircle2 size={12} /> Disetujui
                    </span>
                );
            case 'ditolak':
            case 'batal':
                return (
                    <span className="flex items-center gap-1 text-red-600 font-bold text-xs bg-red-50 px-2.5 py-1 rounded-md">
                        <XCircle size={12} /> Ditolak
                    </span>
                );
            default:
                return (
                    <span className="flex items-center gap-1 text-amber-600 font-bold text-xs bg-amber-50 px-2.5 py-1 rounded-md">
                        <AlertCircle size={12} /> Pending
                    </span>
                );
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center text-gray-500 font-medium text-sm animate-pulse">
                    🔄 Memuat data reservasi hari ini...
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-1">
            {/* HEADER & TOMBOL KEMBALI & TOMBOL RIWAYAT */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4">
                    
                    <div>
                        <h1 className="text-[#053E2E] text-xl md:text-2xl font-black uppercase tracking-wide flex items-center gap-2">
                            <History size={22} className="text-[#053E2E]" />
                            Reservasi Privat Hari Ini
                        </h1>
                        <p className="text-xs text-gray-400 font-bold mt-0.5">
                            Menampilkan daftar sewa lapangan pribadi Anda untuk hari ini
                        </p>
                    </div>
                </div>

                {/* TOMBOL BARU: Semua Riwayat Reservasi */}
                <button
                    onClick={() => navigate('/pelanggan/semua-riwayat-reservasi')} // Sesuaikan dengan route semua riwayat Anda
                    className="flex items-center justify-center gap-2 bg-[#053E2E] hover:bg-[#0b543f] text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-xl transition-all shadow-sm hover:shadow active:scale-95"
                >
                    <FileText size={16} />
                    Semua Riwayat Reservasi
                </button>
            </div>

            {/* LIST UTAMA */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                {historyData.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {historyData.map((res, index) => (
                            <div 
                                key={index}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition duration-200 overflow-hidden flex flex-col"
                            >
                                <div className="bg-gray-50/80 border-b border-gray-100 p-4 flex justify-between items-start gap-2">
                                    <div>
                                        <h3 className="text-sm font-black text-gray-800 uppercase tracking-wide">
                                            {res.lapangan?.nama_lapangan || 'Lapangan'}
                                        </h3>
                                        <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                                            ID Booking: #{res.id_reservasi || res.id}
                                        </p>
                                    </div>
                                    {getStatusBadge(res.statusReservasi || res.status_reservasi)}
                                </div>

                                <div className="p-4 space-y-3 flex-grow text-xs font-bold text-gray-600">
                                    <div className="flex items-center gap-2.5">
                                        <CalendarRange size={15} className="text-gray-400" />
                                        <span>Tanggal Main :</span>
                                        <span className="text-gray-800 ml-auto">{res.tanggalMain || res.tanggal_main}</span>
                                    </div>

                                    <div className="flex items-center gap-2.5">
                                        <Clock3 size={15} className="text-gray-400" />
                                        <span>Jam Main :</span>
                                        <span className="text-gray-800 ml-auto">
                                            {res.jamMulai?.substring(0, 5) || res.jam_mulai?.substring(0, 5)} - {res.jamAkhir?.substring(0, 5) || res.jam_akhir?.substring(0, 5)}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2.5">
                                        <Receipt size={15} className="text-gray-400" />
                                        <span>Metode / Status Bayar :</span>
                                        <span className="ml-auto flex items-center gap-1.5">
                                            <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px]">
                                                {res.jenisPembayaran || res.jenis_pembayaran}
                                            </span>
                                            <span className={`text-[10px] ${res.statusPembayaran === 'Lunas' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                ({res.statusPembayaran || res.status_pembayaran})
                                            </span>
                                        </span>
                                    </div>

                                    <div className="border-t border-dashed border-gray-100 my-2 pt-2 flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <Wallet size={15} className="text-emerald-600" />
                                            <span className="text-gray-400">Total Harga</span>
                                        </div>
                                        <span className="text-sm font-black text-[#053E2E]">
                                            {formatRupiah(res.totalHarga || res.total_harga)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center text-center py-16 text-gray-400">
                        <CheckCircle2 size={48} className="text-[#053E2E] mb-3 opacity-30" />
                        <h3 className="text-base font-black text-gray-700 uppercase tracking-wide">Belum Ada Reservasi</h3>
                        <p className="text-xs text-gray-400 max-w-xs mt-1 font-medium">
                            Anda belum memiliki agenda reservasi privat untuk hari ini.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}