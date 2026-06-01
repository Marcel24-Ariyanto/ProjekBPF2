import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; 

export default function Reservasi() {
    const navigate = useNavigate();

    // 1. STRUKTUR LAPANGAN FRONTEND
    const courts = [
        { id: 'A', name: 'A' },
        { id: 'B', name: 'B' },
        { id: 'C', name: 'C' },
        { id: 'D', name: 'D' }
    ];

    // State Aplikasi
    const [reservations, setReservations] = useState([]); 
    const [historyData, setHistoryData] = useState([]);  
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); 
    const [loading, setLoading] = useState(true);

    // Generate Rentang Waktu Tabel (08:00 sampai 24:00)
    const generateTimeSlots = () => {
        const slots = [];
        for (let hour = 8; hour < 24; hour++) {
            const start = String(hour).padStart(2, '0') + ':00';
            const end = String(hour + 1).padStart(2, '0') + ':00';
            slots.push(`${start} - ${end}`);
        }
        return slots;
    };
    const timeSlots = generateTimeSlots();

    // Ambil data setiap kali tanggal diubah
    useEffect(() => {
        fetchAllData();
    }, [selectedDate]);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            // Memanggil API yang mengarah ke ReservasiController@index
            const token = localStorage.getItem('token');
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            
            const reservasiRes = await axios.get(`/api/reservasi?tanggal=${selectedDate}`, { headers });
            
            if (reservasiRes.data.success) {
                // 1. Simpan data visual matriks (tetap seperti semula)
                setReservations(reservasiRes.data.data || []); 

                // 2. AMBIL DATA HISTORY & LAKUKAN SORTING KUSTOM
                const rawHistory = reservasiRes.data.history || reservasiRes.data.data || [];
                
                // Fungsi pembantu untuk memberikan bobot urutan status
                const getStatusWeight = (status) => {
                    const s = String(status).toLowerCase().trim();
                    if (s === 'pending') return 1;
                    if (s === 'disetujui') return 2;
                    if (s === 'ditolak') return 3;
                    if (s === 'dibatalkan') return 4;
                    return 5; // Jaga-jaga jika ada status lain
                };

                const sortedHistory = [...rawHistory].sort((a, b) => {
                    const weightA = getStatusWeight(a.status_reservasi);
                    const weightB = getStatusWeight(b.status_reservasi);

                    // Jika bobot status berbeda, urutkan berdasarkan status (Pending -> Disetujui -> Ditolak -> Dibatalkan)
                    if (weightA !== weightB) {
                        return weightA - weightB;
                    }

                    // Jika statusnya SAMA, urutkan berdasarkan Jam Mulai secara Ascending (Pagi ke Malam)
                    const jamA = a.jam_mulai || '';
                    const jamB = b.jam_mulai || '';
                    return jamA.localeCompare(jamB);
                });

                // Simpan hasil sort ke state historyData
                setHistoryData(sortedHistory); 
            }
        } catch (error) {
            console.error("Gagal mengambil data reservasi dari Controller:", error);
        } finally {
            setLoading(false);
        }
    };

    // =======================================================
    // LOGIKA COCOK JAM & LAPANGAN (MENYAMAKAN DATA CONTROLLER)
    // =======================================================
    const checkSlotStatus = (timeSlot, courtName) => {
        const [slotMulai] = timeSlot.split(' - ');

        const isBooked = reservations.some(res => {
            const jamMulaiDb = res.jam_mulai ? res.jam_mulai.substring(0, 5) : '';
            const namaLapanganDb = String(res.nama_lapangan || '').toLowerCase().trim();
            const namaLapanganFrontend = String(courtName).toLowerCase().trim();

            return (
                namaLapanganDb.includes(namaLapanganFrontend) && 
                String(res.status_reservasi).toLowerCase() === 'disetujui' &&
                slotMulai === jamMulaiDb
            );
        });

        if (isBooked) {
            return {
                status: 'Tidak Tersedia',
                class: 'bg-red-50 text-red-500 border border-red-100 cursor-not-allowed',
                icon: '❌'
            };
        }

        return {
            status: 'Tersedia',
            class: 'bg-green-50 text-green-600 hover:bg-green-100 cursor-pointer',
            icon: '✔️'
        };
    };

    const handleSlotClick = (time, courtName, currentStatus) => {
        if (currentStatus === 'Tidak Tersedia') {
            alert('Maaf, slot jadwal lapangan ini sudah di-booking orang lain!');
            return;
        }
        
        navigate('/admin/reservasi/tambah', { 
            state: { 
                tanggal: selectedDate,
                jam: time, 
                lapangan: courtName 
            } 
        });
    };

    // Helper Fungsi untuk pewarnaan Badge Status secara dinamis
    const getStatusBadgeClass = (status) => {
        const s = String(status).toLowerCase().trim();
        switch (s) {
            case 'pending':
                return 'bg-blue-50 text-blue-600 border border-blue-100 animate-pulse'; // Efek pulse biar menarik perhatian admin
            case 'disetujui':
                return 'bg-green-50 text-green-600 border border-green-100';
            case 'ditolak':
                return 'bg-red-50 text-red-600 border border-red-100';
            case 'dibatalkan':
                return 'bg-gray-100 text-gray-500 border border-gray-200';
            default:
                return 'bg-amber-50 text-amber-600';
        }
    };

    return (
        <div className="p-1 sm:p-4 bg-gray-50 min-h-screen">
            {/* ATAS: Judul Halaman & Kontrol Navigasi */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-[#053E2E] md:text-3xl text-2xl font-black uppercase tracking-wide">Sistem Reservasi</h1>
                    <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Manajemen plotting jadwal dan ketersediaan GOR</p>
                </div>
                
                <div className="flex flex-wrap gap-2 items-center">
                    <input 
                        type="date" 
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#053E2E]"
                    />

                    <button 
                        onClick={() => navigate('/admin/reservasi/ganda')}
                        className="px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all bg-[#053E2E] text-white"
                    >
                        📋 Reservasi Ganda
                    </button>
                    
                    <button 
                        onClick={() => navigate('/admin/reservasi/tambah')} 
                        className="bg-[#FFD56A] text-[#053E2E] hover:bg-[#f3ca5c] px-4 py-2 rounded-xl text-xs font-black tracking-wide shadow-sm transition-all"
                    >
                        ➕ Tambah Reservasi
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {/* TENGAH: MATRIKS KETERSEDIAAN VISUAL */}
                <div className="bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-sm sm:text-lg font-black text-[#053E2E] mb-4 flex items-center gap-2 uppercase tracking-wider">
                        <span>📅</span> Matriks Ketersediaan Lapangan Hari Ini ({selectedDate})
                    </h2>
                    
                    <div className="w-full overflow-x-auto border border-gray-200 rounded-xl max-h-[500px] overflow-y-auto">
                        <table className="w-full table-fixed text-center border-collapse">
                            <thead className="sticky top-0 bg-gray-50 z-10 shadow-sm">
                                <tr className="text-gray-700 font-bold border-b border-gray-200 bg-gray-50">
                                    <th rowSpan="2" className="p-2 sm:p-4 border-r border-gray-200 w-[22%] text-left align-middle text-[11px] sm:text-sm bg-gray-50">
                                        Jam
                                    </th>
                                    <th colSpan={courts.length} className="p-1 sm:p-2 border-b border-gray-200 uppercase tracking-wider text-[10px] sm:text-xs text-gray-500 w-[78%] bg-gray-50">
                                        Lapangan
                                    </th>
                                </tr>
                                <tr className="text-gray-700 font-bold border-b border-gray-200 bg-gray-50">
                                    {courts.map((court) => (
                                        <th key={court.id} className="p-1 sm:p-3 border-r border-gray-200 text-center text-xs sm:text-sm font-black text-[#053E2E]">
                                            {court.id}
                                            <span className="block text-[8px] sm:text-[10px] text-gray-400 font-normal normal-case leading-tight mt-0.5">
                                                {court.name.split(' ')[2] || ''}
                                            </span>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="text-xs sm:text-sm font-semibold text-gray-600 divide-y divide-gray-200">
                                {loading ? (
                                    <tr>
                                        <td colSpan={courts.length + 1} className="p-10 text-center text-gray-400">Memuat data ketersediaan...</td>
                                    </tr>
                                ) : (
                                    timeSlots.map((time, tIdx) => (
                                        <tr key={tIdx} className="hover:bg-gray-50/30">
                                            <td className="p-1 sm:p-4 border-r border-gray-200 text-left font-bold text-gray-800 bg-gray-50/50 text-[10px] sm:text-xs tracking-tighter sm:tracking-normal whitespace-nowrap sticky left-0 z-5">
                                                {time}
                                            </td>
                                            {courts.map((court) => {
                                                const slot = checkSlotStatus(time, court.name);
                                                return (
                                                    <td 
                                                        key={court.id} 
                                                        className={`p-2 sm:p-3 border-r border-gray-200 font-bold transition-all text-center select-none ${slot.class}`}
                                                        onClick={() => handleSlotClick(time, court.name, slot.status)}
                                                    >
                                                        <span className="text-xs sm:text-sm">{slot.icon}</span>
                                                        <span className="hidden sm:inline-block ml-1 text-xs">
                                                            {slot.status === 'Tersedia' ? 'Tersedia' : 'Penuh'}
                                                        </span>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* BAWAH: TABEL BUKTI RIWAYAT DATA BOOKING TERBARU */}
                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-base sm:text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
                        <span>📜</span> Riwayat Data Booking Hari Ini ({selectedDate})
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[500px]">
                            <thead>
                                <tr className="border-b border-gray-200 text-gray-400 text-xs sm:text-sm font-semibold">
                                    <th className="pb-3">User ID</th>
                                    <th className="pb-3">Lapangan</th>
                                    <th className="pb-3">Mulai</th>
                                    <th className="pb-3">Selesai</th>
                                    <th className="pb-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="text-xs sm:text-sm font-medium text-gray-600 divide-y divide-gray-100">
                                {historyData.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="py-4 text-center text-gray-400">Tidak ada bookingan pada tanggal ini.</td>
                                    </tr>
                                ) : (
                                    historyData.map((row, index) => (
                                        <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="py-4 text-gray-800 font-bold">User #{row.id_user || row.user_id || row.id}</td>
                                            <td className="py-4 text-[11px] sm:text-xs font-semibold text-[#053E2E]">{row.nama_lapangan}</td>
                                            <td className="py-4 text-gray-500 whitespace-nowrap">{row.jam_mulai}</td>
                                            <td className="py-4 text-gray-500 whitespace-nowrap">{row.jam_akhir}</td>
                                            <td className="py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-extrabold ${getStatusBadgeClass(row.status_reservasi)}`}>
                                                    {row.status_reservasi}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}