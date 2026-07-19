import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    CalendarRange, 
    Hourglass, 
    Wallet, 
    BellRing, 
    PlusCircle, 
    Layers,
    Clock3,
    XCircle,
    CheckCircle2,
    CalendarDays,
    RefreshCw
} from 'lucide-react';

export default function CustomerDashboard() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    
    // State Gabungan: Statistik Dashboard & Data Lapangan
    const [stats, setStats] = useState({
        total_reservasi_saya: 0,
        jam_bermain_saya: 0,
        total_kontribusi_biaya: 0,
        reservasi_aktif: 0
    });

    const [courts, setCourts] = useState([
        { id: 1, name: "Lapangan A", price: "Rp40.000 / Jam", schedule: [] },
        { id: 2, name: "Lapangan B", price: "Rp40.000 / Jam", schedule: [] },
        { id: 3, name: "Lapangan C", price: "Rp50.000 / Jam", schedule: [] },
        { id: 4, name: "Lapangan D",  price: "Rp50.000 / Jam", schedule: [] },
    ]);

    useEffect(() => {
        const fetchAllDashboardData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                // 1. Ambil Data Statistik Dashboard Pelanggan
                const statsResponse = await fetch('http://127.0.0.1:8000/api/customer/dashboard-stats', {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (statsResponse.status === 401) {
                    handleLogout();
                    return;
                }

                const statsResult = await statsResponse.json();
                
                if (statsResponse.ok && statsResult.success) {
                    // Pengecekan pintar untuk struktur objek JSON backend agar tidak bernilai 0
                    if (statsResult.data && statsResult.data.total_reservasi_saya !== undefined) {
                        setStats(statsResult.data);
                    } else if (statsResult.data?.stats) {
                        setStats(statsResult.data.stats);
                    }
                }

                // 2. Ambil Data Jadwal Lapangan Terisi Hari Ini
                const jadwalResponse = await fetch("http://localhost:8000/api/jadwal-hari-ini");
                const jadwalResult = await jadwalResponse.json();

                if (jadwalResult.success) {
                    const semuaJadwalTerisi = jadwalResult.data;

                    setCourts(prevCourts => 
                        prevCourts.map((court) => {
                            const jadwalLapanganIni = semuaJadwalTerisi.filter(
                                (booking) => String(booking.id_lapangan) === String(court.id)
                            );

                            const newSchedule = jadwalLapanganIni.map((booking) => {
                                const jamMulai = booking.jam_mulai.substring(0, 5);
                                const jamAkhir = booking.jam_akhir.substring(0, 5);
                                return {
                                    time: `${jamMulai} - ${jamAkhir}`,
                                    available: false
                                };
                            });

                            return { ...court, schedule: newSchedule };
                        })
                    );
                }

            } catch (error) {
                console.error("Gagal mengambil data dashboard secara keseluruhan:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllDashboardData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(number || 0);
    };

    const getFormattedDate = () => {
        return new Date().toLocaleDateString('id-ID', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center text-gray-500 font-medium text-sm animate-pulse flex items-center gap-2">
                    <RefreshCw size={16} className="animate-spin text-emerald-600" /> Sinkronisasi aktivitas & jadwal lapangan...
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 p-1">
            {/* 1. HEADER & ACTION BUTTONS */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <div>
                    <h1 className="text-[#053E2E] text-2xl md:text-3xl font-black uppercase tracking-wide">
                        Dashboard Pelanggan
                    </h1>
                    <p className="text-xs md:text-sm text-gray-400 font-bold mt-1 flex items-center gap-1">
                        <CalendarDays size={14} className="text-gray-400" /> {getFormattedDate()}
                    </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-3">
                    <button 
                        onClick={() => navigate('/pelanggan/reservasi-ganda/tambah')}
                        className="flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200/70 hover:bg-amber-100/70 px-4 py-2.5 rounded-xl font-bold text-xs md:text-sm transition-all active:scale-95 shadow-sm"
                    >
                        <Layers size={16} />
                        Reservasi Ganda
                    </button>
                    <button 
                        onClick={() => navigate('/pelanggan/reservasi-tunggal/tambah')}
                        className="flex items-center gap-2 bg-[#053E2E] text-white hover:bg-[#043326] px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm transition-all active:scale-95 shadow-md shadow-green-900/10"
                    >
                        <PlusCircle size={16} />
                        Booking Lapangan
                    </button>
                </div>
            </div>

            {/* 2. STATS CARDS GRID */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {/* Total Pemesan */}
                <div className="bg-white p-4 md:p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl hidden sm:block">
                        <CalendarRange size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider">Total Pemesan Saya</p>
                        <p className="text-lg md:text-2xl font-black text-gray-800 mt-1">
                            {stats?.total_reservasi_saya || 0} <span className="text-xs md:text-sm font-semibold text-gray-400">Kali</span>
                        </p>
                    </div>
                </div>

                {/* Total Jam Bermain */}
                <div className="bg-white p-4 md:p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl hidden sm:block">
                        <Hourglass size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider">Total Jam Bermain</p>
                        <p className="text-lg md:text-2xl font-black text-gray-800 mt-1">
                            {stats?.jam_bermain_saya || 0} <span className="text-xs md:text-sm font-semibold text-gray-400">Jam</span>
                        </p>
                    </div>
                </div>

                {/* Total Pengeluaran */}
                <div className="bg-white p-4 md:p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl hidden sm:block">
                        <Wallet size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider">Pengeluaran Bulan Ini</p>
                        <p className="text-lg md:text-2xl font-black text-emerald-700 mt-1">
                            {formatRupiah(stats?.total_kontribusi_biaya)}
                        </p>
                    </div>
                </div>

                {/* Booking Aktif */}
                <div className="bg-white p-4 md:p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl hidden sm:block">
                        <BellRing size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider">Booking Aktif / Pending</p>
                        <p className="text-lg md:text-2xl font-black text-gray-800 mt-1">
                            {stats?.reservasi_aktif || 0} <span className="text-xs md:text-sm font-semibold text-gray-400">Pesanan</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. TAMPILAN CARD LAPANGAN (INTEGRASI LANGSUNG JADWAL SECTION) */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {courts.map((court, index) => (
                        <div
                            key={index}
                            className="bg-white rounded-2xl border border-gray-100 shadow-md hover:shadow-xl transition duration-300 overflow-hidden flex flex-col"
                        >
                            {/* Header Card Lapangan */}
                            <div className="bg-[#053E2E] text-white p-5">
                                <h3 className="text-xl font-bold tracking-wide">{court.name}</h3>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-xs bg-emerald-900/50 text-emerald-200 px-2.5 py-0.5 rounded-md font-semibold">
                                        {court.type}
                                    </span>
                                    <span className="text-xs font-bold text-amber-300">{court.price}</span>
                                </div>
                            </div>

                            {/* List Jam Booking */}
                            <div className="p-5 space-y-3 flex-grow bg-gray-50/50">
                                {court.schedule.length > 0 ? (
                                    court.schedule.map((item, i) => (
                                        <div
                                            key={i}
                                            className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 shadow-2xs"
                                        >
                                            <div className="flex items-center gap-2">
                                                <Clock3 size={16} className="text-gray-400" />
                                                <span className="text-xs font-bold text-gray-700">{item.time}</span>
                                            </div>
                                            <span className="flex items-center gap-1 text-red-500 font-bold text-xs bg-red-50 px-2 py-0.5 rounded-md">
                                                <XCircle size={12} />
                                                Terisi
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center py-6 text-gray-400 h-full">
                                        <CheckCircle2 size={28} className="text-emerald-500 mb-1.5 opacity-70" />
                                        <p className="text-xs font-bold text-gray-500">Belum ada reservasi.</p>
                                        <p className="text-[10px] text-gray-400 mt-0.5">Tersedia seharian penuh!</p>
                                    </div>
                                )}
                            </div>

                            {/* Tombol Aksi Lapangan */}
                            <div className="p-4 bg-white border-t border-gray-50">
                                <button
                                    onClick={() =>
                                        navigate(
                                            "/pelanggan/reservasi-langsung/tambah",
                                            {
                                                state: {
                                                    id_lapangan: court.id,
                                                    nama_lapangan: court.name,
                                                    harga_string: court.price,
                                                },
                                            },
                                        )
                                    }
                                    className="w-full bg-[#053E2E] hover:bg-[#043326] text-white text-xs rounded-xl py-2.5 font-bold transition shadow-sm"
                                >
                                    Reservasi Lapangan
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}