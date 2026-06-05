import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Reservasi() {
    const navigate = useNavigate();

    // 1. STRUKTUR LAPANGAN FRONTEND (Disamakan dengan data pembanding matriks)
    const courts = [
        { id: "A", name: "A" },
        { id: "B", name: "B" },
        { id: "C", name: "C" },
        { id: "D", name: "D" },
    ];

    // State Aplikasi
    const [reservations, setReservations] = useState([]);
    const [historyData, setHistoryData] = useState([]);
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0],
    );
    const [loading, setLoading] = useState(true);

    // Generate Rentang Waktu Tabel (08:00 sampai 24:00)
    const generateTimeSlots = () => {
        const slots = [];
        for (let hour = 8; hour < 24; hour++) {
            const start = String(hour).padStart(2, "0") + ":00";
            const end = String(hour + 1).padStart(2, "0") + ":00";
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
            const token = localStorage.getItem("token");
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            // Memanggil API Laravel yang sudah menggunakan Eager Loading .with(['user', 'lapangan'])
            const reservasiRes = await axios.get(
                `/api/reservasi?tanggal=${selectedDate}`,
                { headers },
            );

            if (reservasiRes.data.success) {
                // 1. Simpan data visual matriks
                setReservations(reservasiRes.data.data || []);

                // 2. AMBIL DATA HISTORY & LAKUKAN SORTING KUSTOM
                const rawHistory = reservasiRes.data.data || [];

                // Fungsi pembantu untuk memberikan bobot urutan status
                const getStatusWeight = (status) => {
                    const s = String(status).toLowerCase().trim();
                    if (s === "pending") return 1;
                    if (s === "disetujui") return 2;
                    if (s === "ditolak") return 3;
                    if (s === "dibatalkan") return 4;
                    return 5;
                };

                const sortedHistory = [...rawHistory].sort((a, b) => {
                    const weightA = getStatusWeight(a.status_reservasi);
                    const weightB = getStatusWeight(b.status_reservasi);

                    // Urutkan berdasarkan status (Pending -> Disetujui -> Ditolak -> Dibatalkan)
                    if (weightA !== weightB) {
                        return weightA - weightB;
                    }

                    // Jika status sama, urutkan berdasarkan Jam Mulai secara Ascending
                    const jamA = a.jam_mulai || "";
                    const jamB = b.jam_mulai || "";
                    return jamA.localeCompare(jamB);
                });

                // Simpan hasil sort ke state historyData
                setHistoryData(sortedHistory);
            }
        } catch (error) {
            console.error(
                "Gagal mengambil data reservasi dari Controller:",
                error,
            );
        } finally {
            setLoading(false);
        }
    };

    // =======================================================
    // LOGIKA COCOK JAM & LAPANGAN (MENYAMAKAN DATA CONTROLLER)
    // =======================================================
    const checkSlotStatus = (timeSlot, courtName) => {
        const [slotMulai] = timeSlot.split(" - ");

        const isBooked = reservations.some((res) => {
            const jamMulaiDb = res.jam_mulai
                ? res.jam_mulai.substring(0, 5)
                : "";

            // Cek nama_lapangan dari eager loading objek 'lapangan' atau fallback ke properti root-nya
            const namaLapanganDb = String(
                res.lapangan?.nama_lapangan || res.nama_lapangan || "",
            )
                .toLowerCase()
                .trim();
            const namaLapanganFrontend = String(courtName).toLowerCase().trim();

            return (
                namaLapanganDb.includes(namaLapanganFrontend) &&
                String(res.status_reservasi).toLowerCase() === "disetujui" &&
                slotMulai === jamMulaiDb
            );
        });

        if (isBooked) {
            return {
                status: "Tidak Tersedia",
                class: "bg-red-50 text-red-500 border border-red-100 cursor-not-allowed",
                icon: "❌",
            };
        }

        return {
            status: "Tersedia",
            class: "bg-green-50 text-green-600 hover:bg-green-100 cursor-pointer",
            icon: "✔️",
        };
    };

    const handleSlotClick = (time, courtName, currentStatus) => {
        if (currentStatus === "Tidak Tersedia") {
            alert(
                "Maaf, slot jadwal lapangan ini sudah di-booking orang lain!",
            );
            return;
        }

        navigate("/admin/reservasi/tambah", {
            state: {
                tanggal: selectedDate,
                jam: time,
                lapangan: courtName,
            },
        });
    };

    // Helper Fungsi untuk pewarnaan Badge Status secara dinamis
    const getStatusBadgeClass = (status) => {
        const s = String(status).toLowerCase().trim();
        switch (s) {
            case "pending":
                return "bg-blue-50 text-blue-600 border border-blue-100 animate-pulse";
            case "disetujui":
                return "bg-green-50 text-green-600 border border-green-100";
            case "ditolak":
                return "bg-red-50 text-red-600 border border-red-100";
            case "dibatalkan":
                return "bg-gray-100 text-gray-500 border border-gray-200";
            default:
                return "bg-amber-50 text-amber-600";
        }
    };

    return (
        <div className="">
            {/* ATAS: Judul Halaman & Kontrol Navigasi */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-[#053E2E] md:text-3xl text-2xl font-black uppercase tracking-wide">
                        Sistem Reservasi
                    </h1>
                    <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">
                        Manajemen plotting jadwal dan ketersediaan GOR
                    </p>
                </div>

                {/* KONTROL NAVIGASI: 1 Baris di Desktop, 2 Baris di Mobile */}
                <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto items-stretch md:items-center">
                    {/* BARIS 1 (Mobile): Input Tanggal Penuh */}
                    <div className="w-full md:w-auto">
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#053E2E] w-full md:w-[150px]"
                        />
                    </div>

                    {/* BARIS 2 (Mobile): Dua Button Sebaris */}
                    <div className="flex flex-row gap-2 w-full md:w-auto">
                        <button
                            onClick={() => navigate("/admin/reservasi/ganda")}
                            className="px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all bg-[#053E2E] text-white whitespace-nowrap flex-1 md:flex-none text-center shadow-sm"
                        >
                            📋 Reservasi Ganda
                        </button>

                        <button
                            onClick={() => navigate("/admin/reservasi/tambah")}
                            className="bg-[#FFD56A] text-[#053E2E] hover:bg-[#f3ca5c] px-4 py-2 rounded-xl text-xs font-black tracking-wide shadow-sm transition-all whitespace-nowrap flex-1 md:flex-none text-center"
                        >
                            ➕ Reservasi
                        </button>
                    </div>
                </div>
            </div>

            {/* KONTEN UTAMA: Menggunakan Grid untuk tampilan Desktop Menyamping, Mobile Kebawah */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* KIRI / SEBELAHAN (Lebar 5 dari 12 bagian kolom desktop): MATRIKS KETERSEDIAAN VISUAL */}
                <div className="lg:col-span-5 bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-sm sm:text-lg font-black text-[#053E2E] mb-4 flex items-center gap-2 uppercase tracking-wider">
                        <span>📅</span> Matriks Lapangan
                    </h2>

                    <div className="w-full overflow-x-auto border border-gray-200 rounded-xl max-h-[600px] overflow-y-auto">
                        <table className="w-full table-fixed text-center border-collapse">
                            <thead className="sticky top-0 bg-gray-50 z-10 shadow-sm">
                                <tr className="text-gray-700 font-bold border-b border-gray-200 bg-gray-50">
                                    <th
                                        rowSpan="2"
                                        className="p-2 border-r border-gray-200 w-[28%] text-left align-middle text-[11px] sm:text-xs bg-gray-50"
                                    >
                                        Jam
                                    </th>
                                    <th
                                        colSpan={courts.length}
                                        className="p-1 border-b border-gray-200 uppercase tracking-wider text-[10px] text-gray-500 w-[72%] bg-gray-50"
                                    >
                                        Lapangan
                                    </th>
                                </tr>
                                <tr className="text-gray-700 font-bold border-b border-gray-200 bg-gray-50">
                                    {courts.map((court) => (
                                        <th
                                            key={court.id}
                                            className="p-1 sm:p-2 border-r border-gray-200 text-center text-xs font-black text-[#053E2E]"
                                        >
                                            {court.id}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="text-xs font-semibold text-gray-600 divide-y divide-gray-200">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={courts.length + 1}
                                            className="p-10 text-center text-gray-400"
                                        >
                                            Memuat data ketersediaan...
                                        </td>
                                    </tr>
                                ) : (
                                    timeSlots.map((time, tIdx) => (
                                        <tr
                                            key={tIdx}
                                            className="hover:bg-gray-50/30"
                                        >
                                            <td className="p-2 border-r border-gray-200 text-left font-bold text-gray-800 bg-gray-50/50 text-[10px] tracking-tighter whitespace-nowrap sticky left-0 z-5">
                                                {time}
                                            </td>
                                            {courts.map((court) => {
                                                const slot = checkSlotStatus(
                                                    time,
                                                    court.name,
                                                );
                                                return (
                                                    <td
                                                        key={court.id}
                                                        className={`p-2 border-r border-gray-200 font-bold transition-all text-center select-none ${slot.class}`}
                                                        onClick={() =>
                                                            handleSlotClick(
                                                                time,
                                                                court.name,
                                                                slot.status,
                                                            )
                                                        }
                                                    >
                                                        <span className="text-xs">
                                                            {slot.icon}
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

                {/* KANAN / SEBELAHAN (Lebar 7 dari 12 bagian kolom desktop): TABEL BUKTI RIWAYAT DATA BOOKING TERBARU */}
                <div className="lg:col-span-7 bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 h-full">
                    <h2 className="text-base sm:text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
                        <span>📜</span> Riwayat Data Booking Hari Ini (
                        {selectedDate})
                    </h2>
                    <div className="overflow-x-auto max-h-[600px] overflow-y-auto border border-gray-100 rounded-xl">
                        <table className="w-full text-left border-collapse min-w-[450px]">
                            <thead className="sticky top-0 bg-white z-10 shadow-sm border-b border-gray-200">
                                <tr className="text-gray-400 text-xs sm:text-sm font-semibold bg-white">
                                    <th className="pb-3 pt-2 pl-2">
                                        Nama User
                                    </th>
                                    <th className="pb-3 pt-2">Lapangan</th>
                                    <th className="pb-3 pt-2">Mulai</th>
                                    <th className="pb-3 pt-2">Selesai</th>
                                    <th className="pb-3 pt-2">Pembayaran</th>
                                    <th className="pb-3 pt-2 pr-2 text-center">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="text-xs sm:text-sm font-medium text-gray-600 divide-y divide-gray-100">
                                {historyData.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="py-10 text-center text-gray-400"
                                        >
                                            Tidak ada bookingan pada tanggal
                                            ini.
                                        </td>
                                    </tr>
                                ) : (
                                    historyData.map((row, index) => (
                                        <tr
                                            key={index}
                                            className="hover:bg-gray-50/50 transition-colors"
                                        >
                                            <td
                                                className="py-4 pl-2 text-gray-800 font-bold max-w-[120px] truncate"
                                                title={row.user?.nama_lengkap}
                                            >
                                                {row.user?.nama_lengkap ||
                                                    `User #${row.id_user}`}
                                            </td>
                                            <td className="py-4 text-[11px] sm:text-xs font-semibold text-[#053E2E]">
                                                {row.lapangan?.nama_lapangan ||
                                                    row.nama_lapangan ||
                                                    "Tidak Diketahui"}
                                            </td>
                                            <td className="py-4 text-gray-500 whitespace-nowrap">
                                                {row.jam_mulai
                                                    ? row.jam_mulai.substring(
                                                          0,
                                                          5,
                                                      )
                                                    : "-"}
                                            </td>
                                            <td className="py-4 text-gray-500 whitespace-nowrap">
                                                {row.jam_akhir
                                                    ? row.jam_akhir.substring(
                                                          0,
                                                          5,
                                                      )
                                                    : "-"}
                                            </td>
                                            {/* 1. Status Pembayaran (Gaya Pastel Lembut Bergaris) */}
                                            <td className="py-4 text-center">
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold inline-block min-w-[85px] text-center border ${
                                                        String(
                                                            row.status_pembayaran,
                                                        )
                                                            .toLowerCase()
                                                            .trim() === "lunas"
                                                            ? "bg-green-50 text-green-600 border-green-100"
                                                            : "bg-amber-50 text-amber-600 border-amber-100"
                                                    }`}
                                                >
                                                    {row.status_pembayaran ||
                                                        "Belum Bayar"}
                                                </span>
                                            </td>

                                            {/* 2. Status Reservasi (Gaya Solid Berwarna Tegas & Kontras) */}
                                            <td className="py-4 pr-2 text-center">
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-block min-w-[80px] text-center uppercase tracking-wider ${(() => {
                                                        const s = String(
                                                            row.status_reservasi,
                                                        )
                                                            .toLowerCase()
                                                            .trim();
                                                        switch (s) {
                                                            case "pending":
                                                                return "bg-blue-100 text-blue-800 border border-blue-200 animate-pulse";
                                                            case "disetujui":
                                                                return "bg-[#053E2E] text-white shadow-sm font-black"; // Hijau GOR Solid
                                                            case "ditolak":
                                                                return "bg-red-600 text-white shadow-sm font-black"; // Merah Solid
                                                            case "dibatalkan":
                                                                return "bg-gray-200 text-gray-500 border border-gray-300 line-through opacity-75";
                                                            default:
                                                                return "bg-purple-100 text-purple-700";
                                                        }
                                                    })()}`}
                                                >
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
