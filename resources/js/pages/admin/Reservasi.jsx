import { BiHistory, BiCopyAlt, BiPlus, BiEdit, BiTrash } from "react-icons/bi";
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
    const [reservations, setReservations] = useState([]); // Khusus untuk visual matriks ketersediaan waktu
    const [historyData, setHistoryData] = useState([]); // Data riwayat untuk tabel bawah
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0],
    );
    const [loading, setLoading] = useState(true);

    // State Filter & Pagination Khusus Tabel Riwayat Ber-paginate
    const [filterType, setFilterType] = useState("all"); // 'all', 'today', 'custom'
    const [customFilterDate, setCustomFilterDate] = useState(
        new Date().toISOString().split("T")[0],
    );
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalResults, setTotalResults] = useState(0);
    const itemsPerPage = 10; // Jumlah baris riwayat per halaman

    // Generate Rentang Waktu Tabel Matriks (08:00 sampai 24:00)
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

    // Trigger Fetching Data ketika parameter berubah
    useEffect(() => {
        fetchMatrixData();
    }, [selectedDate]);

    useEffect(() => {
        fetchHistoryData();
    }, [filterType, customFilterDate, currentPage]);

    // 1. Fetching Data untuk Visual Matriks (Berdasarkan tanggal yang dipilih di bagian atas)
    const fetchMatrixData = async () => {
        try {
            const token = localStorage.getItem("token");
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const res = await axios.get(
                `/api/reservasi?tanggal=${selectedDate}`,
                { headers },
            );
            if (res.data.success) {
                setReservations(res.data.data || []);
            }
        } catch (error) {
            console.error("Gagal mengambil data matriks:", error);
        }
    };

    // 2. Fetching Data Riwayat dengan Pagination & Filter Dinamis
    const fetchHistoryData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            let targetUrl = `/api/reservasi`;
            if (filterType === "today") {
                const localDate = new Date();
                const year = localDate.getFullYear();
                const month = String(localDate.getMonth() + 1).padStart(2, "0");
                const day = String(localDate.getDate()).padStart(2, "0");
                const todayStr = `${year}-${month}-${day}`;

                targetUrl += `?tanggal=${todayStr}`;
            } else if (filterType === "custom") {
                targetUrl += `?tanggal=${customFilterDate}`;
            }

            const res = await axios.get(targetUrl, { headers });

            if (res.data.success) {
                const rawHistory = res.data.data || [];

                // Fungsi pembantu sorting kustom status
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
                    if (weightA !== weightB) return weightA - weightB;

                    const jamA = a.jam_mulai || "";
                    const jamB = b.jam_mulai || "";
                    return jamA.localeCompare(jamB);
                });

                // Client-side Pagination logic
                setTotalResults(sortedHistory.length);
                setTotalPages(
                    Math.ceil(sortedHistory.length / itemsPerPage) || 1,
                );

                const indexOfLastItem = currentPage * itemsPerPage;
                const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                setHistoryData(
                    sortedHistory.slice(indexOfFirstItem, indexOfLastItem),
                );
            }
        } catch (error) {
            console.error("Gagal mengambil data riwayat tabel:", error);
        } finally {
            setLoading(false);
        }
    };

    // Fungsi Aksi Hapus Data Rekor Reservasi
    const handleIdDelete = async (id) => {
        if (
            !window.confirm(
                "Apakah Anda yakin ingin menghapus data reservasi ini secara permanen?",
            )
        ) {
            return;
        }

        try {
            const token = localStorage.getItem("token");
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const res = await axios.delete(`/api/reservasi/${id}`, { headers });

            if (res.data.success) {
                alert("Reservasi berhasil dihapus!");
                fetchMatrixData();
                fetchHistoryData();
            } else {
                alert(res.data.message || "Gagal menghapus data.");
            }
        } catch (error) {
            console.error("Terjadi kesalahan saat menghapus data:", error);
            alert("Terjadi kesalahan pada server.");
        }
    };

    const handleFilterTypeChange = (type) => {
        setFilterType(type);
        setCurrentPage(1);
    };

    // LOGIKA COCOK JAM & LAPANGAN (Untuk visual matriks)
    const checkSlotStatus = (timeSlot, courtName) => {
        const [slotMulai] = timeSlot.split(" - ");
        const isBooked = reservations.some((res) => {
            const jamMulaiDb = res.jam_mulai
                ? res.jam_mulai.substring(0, 5)
                : "";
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

    return (
        <div>
            {/* ==================================================================== */}
            {/* BAGIAN ATAS: Judul Halaman & Kontrol Navigasi yang Sebelumnya Hilang */}
            {/* ==================================================================== */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-[#053E2E] md:text-3xl text-2xl font-black uppercase tracking-wide">
                        Sistem Reservasi
                    </h1>
                    <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">
                        Manajemen plotting jadwal dan ketersediaan GOR
                    </p>
                </div>

                {/* KONTROL NAVIGASI: Input Tanggal & Tombol Aksi Utama */}
                <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto items-stretch md:items-center">
                    <div className="flex flex-row gap-2 w-full md:w-auto">
                        <button
                            onClick={() => navigate("/admin/reservasi/ganda")}
                            className="px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all bg-[#053E2E] text-white whitespace-nowrap flex-1 md:flex-none text-center shadow-sm"
                        >
                            <BiCopyAlt
                                className="inline-block mr-1"
                                size={16}
                            />{" "}
                            Reservasi Ganda
                        </button>

                        <button
                            onClick={() => navigate("/admin/reservasi/tambah")}
                            className="bg-[#FFD56A] text-[#053E2E] hover:bg-[#f3ca5c] px-4 py-2 rounded-xl text-xs font-black tracking-wide shadow-sm transition-all whitespace-nowrap flex-1 md:flex-none text-center"
                        >
                            <BiPlus className="inline-block mr-1" size={16} />{" "}
                            Reservasi
                        </button>
                    </div>
                </div>
            </div>

            {/* ==================================================================== */}
            {/* KONTEN UTAMA: Area Tabel Data Booking Keseluruhan & Fitur Filter Baru */}
            {/* ==================================================================== */}
            <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 w-full">
                {/* HEADER FILTER TABEL */}
                <div className="mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-gray-100 pb-4">
                    <div>
                        <h2 className="text-base sm:text-lg font-bold text-gray-700 flex items-center gap-2">
                            <BiHistory size={20} className="text-gray-500" />{" "}
                            Riwayat Data Booking Lapangan
                        </h2>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Menampilkan total {totalResults} riwayat pemesanan
                        </p>
                    </div>

                    {/* Filter Segmented Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-xl bg-gray-100 p-1 border border-gray-200">
                            <button
                                onClick={() => handleFilterTypeChange("all")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filterType === "all" ? "bg-white text-[#053E2E] shadow-xs" : "text-gray-500"}`}
                            >
                                Semua Data
                            </button>
                            <button
                                onClick={() => handleFilterTypeChange("today")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filterType === "today" ? "bg-white text-[#053E2E] shadow-xs" : "text-gray-500"}`}
                            >
                                Hari Ini
                            </button>
                            <button
                                onClick={() => handleFilterTypeChange("custom")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filterType === "custom" ? "bg-white text-[#053E2E] shadow-xs" : "text-gray-500"}`}
                            >
                                Pilih Tanggal
                            </button>
                        </div>
                        {filterType === "custom" && (
                            <input
                                type="date"
                                value={customFilterDate}
                                onChange={(e) => {
                                    setCustomFilterDate(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#053E2E]"
                            />
                        )}
                    </div>
                </div>

                {/* AREA DATA TABEL UTAMA */}
                <div className="overflow-x-auto border border-gray-100 rounded-xl relative">
                    {loading && (
                        <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center z-50 text-xs font-bold text-[#053E2E]">
                            Memuat Data...
                        </div>
                    )}
                    <table className="w-full text-left border-collapse min-w-[850px]">
                        <thead className="bg-gray-50/70 border-b border-gray-200">
                            <tr className="text-gray-400 text-xs sm:text-sm font-semibold">
                                <th className="p-3 pl-4">Nama User</th>
                                <th className="p-3">Tanggal</th>
                                <th className="p-3">Lapangan</th>
                                <th className="p-3">Jam Main</th>
                                <th className="p-3 text-center">Pembayaran</th>
                                <th className="p-3 text-center">Status</th>
                                <th className="p-3 pr-4 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="text-xs sm:text-sm font-medium text-gray-600 divide-y divide-gray-100">
                            {historyData.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="py-12 text-center text-gray-400"
                                    >
                                        Tidak ada riwayat booking ditemukan
                                        berdasarkan kriteria filter saat ini.
                                    </td>
                                </tr>
                            ) : (
                                historyData.map((row, index) => (
                                    <tr
                                        key={index}
                                        className="hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="p-3 pl-4 text-gray-800 font-bold">
                                            {row.user?.nama_lengkap ||
                                                `User #${row.id_user}`}
                                        </td>
                                        <td className="p-3 font-semibold text-gray-700">
                                            {row.tanggal_main
                                                ? new Date(
                                                      row.tanggal_main,
                                                  ).toLocaleDateString(
                                                      "id-ID",
                                                      {
                                                          day: "numeric",
                                                          month: "short",
                                                          year: "numeric",
                                                      },
                                                  )
                                                : "-"}
                                        </td>
                                        <td className="p-3 text-xs font-semibold text-[#053E2E]">
                                            {row.lapangan?.nama_lapangan ||
                                                row.nama_lapangan ||
                                                "Tidak Diketahui"}
                                        </td>
                                        <td className="p-3 text-gray-500 whitespace-nowrap">
                                            {row.jam_mulai?.substring(0, 5)} -{" "}
                                            {row.jam_akhir?.substring(0, 5)}
                                        </td>
                                        <td className="p-3 text-center">
                                            <span
                                                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${String(row.status_pembayaran).toLowerCase().trim() === "lunas" ? "bg-green-50 text-green-600 border-green-100" : "bg-amber-50 text-amber-600 border-amber-100"}`}
                                            >
                                                {row.status_pembayaran ||
                                                    "Belum Bayar"}
                                            </span>
                                        </td>
                                        <td className="p-3 text-center">
                                            <span
                                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${(() => {
                                                    const s = String(
                                                        row.status_reservasi,
                                                    )
                                                        .toLowerCase()
                                                        .trim();
                                                    switch (s) {
                                                        case "pending":
                                                            return "bg-blue-100 text-blue-800 border border-blue-200 animate-pulse";
                                                        case "disetujui":
                                                            return "bg-[#053E2E] text-white shadow-sm font-black";
                                                        case "ditolak":
                                                            return "bg-red-600 text-white shadow-sm font-black";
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
                                        <td className="p-3 pr-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() =>
                                                        navigate(
                                                            `/admin/reservasi/edit/${row.id_reservasi}`,
                                                        )
                                                    }
                                                    className="px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-700 font-bold rounded-lg hover:bg-amber-100 transition-all text-xs flex items-center"
                                                >
                                                    <BiEdit
                                                        className="mr-1"
                                                        size={14}
                                                    />{" "}
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleIdDelete(row.id)
                                                    }
                                                    className="px-2.5 py-1 bg-red-50 border border-red-200 text-red-600 font-bold rounded-lg hover:bg-red-100 transition-all text-xs flex items-center"
                                                >
                                                    <BiTrash
                                                        className="mr-1"
                                                        size={14}
                                                    />{" "}
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* AREA PAGINATION TABEL */}
                {totalPages > 1 && (
                    <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-100 pt-4">
                        <div className="text-xs text-gray-500 font-semibold">
                            Menampilkan halaman{" "}
                            <span className="text-gray-800 font-bold">
                                {currentPage}
                            </span>{" "}
                            dari{" "}
                            <span className="text-gray-800 font-bold">
                                {totalPages}
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.max(prev - 1, 1),
                                    )
                                }
                                disabled={currentPage === 1}
                                className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${currentPage === 1 ? "bg-gray-50 border-gray-200 text-gray-300 cursor-not-allowed" : "bg-white border-gray-300 text-gray-600 hover:bg-gray-50"}`}
                            >
                                ◀ Kembali
                            </button>
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`w-8 h-8 rounded-lg border text-xs font-bold transition-all ${currentPage === i + 1 ? "bg-[#053E2E] border-[#053E2E] text-white" : "bg-white border-gray-300 text-gray-600 hover:bg-gray-50"}`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                            <button
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.min(prev + 1, totalPages),
                                    )
                                }
                                disabled={currentPage === totalPages}
                                className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${currentPage === totalPages ? "bg-gray-50 border-gray-200 text-gray-300 cursor-not-allowed" : "bg-white border-gray-300 text-gray-600 hover:bg-gray-50"}`}
                            >
                                Lanjut ▶
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
