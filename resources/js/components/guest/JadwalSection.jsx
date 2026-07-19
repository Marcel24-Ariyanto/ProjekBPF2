import { useState, useEffect } from "react";
import {
    CalendarDays,
    Clock3,
    XCircle,
    CheckCircle2
} from "lucide-react";

export default function JadwalSection() {
    // 1. Schedule sekarang KOSONG secara default, murni menunggu data dari database
    const [courts, setCourts] = useState([
        {
            id: 1,
            name: "Lapangan A",
            type: "Futsal",
            price: "Rp40.000 / Jam",
            schedule: [],
        },
        {
            id: 2,
            name: "Lapangan B",
            type: "Futsal",
            price: "Rp40.000 / Jam",
            schedule: [],
        },
        {
            id: 3,
            name: "Lapangan C",
            type: "Mini Soccer",
            price: "Rp50.000 / Jam",
            schedule: [],
        },
        {
            id: 4,
            name: "Lapangan D",
            type: "Mini Soccer",
            price: "Rp50.000 / Jam",
            schedule: [],
        },
    ]);

  const fetchJadwalHariIni = async () => {
        try {
            const response = await fetch("http://localhost:8000/api/jadwal-hari-ini");
            const result = await response.json();

            if (result.success) {
                const semuaJadwalTerisi = result.data; 

                const updatedCourts = courts.map((court) => {
                    // 👉 PERBAIKAN: Gunakan id_lapangan dan paksa keduanya menjadi teks dengan String()
                    const jadwalLapanganIni = semuaJadwalTerisi.filter(
                        (booking) => String(booking.id_lapangan) === String(court.id)
                    );

                    // Mapping data dari database LANGSUNG ke dalam format tampilan UI
                    const newSchedule = jadwalLapanganIni.map((booking) => {
                        // Memotong detik dari format "08:00:00" menjadi "08:00"
                        const jamMulai = booking.jam_mulai.substring(0, 5);
                        const jamAkhir = booking.jam_akhir.substring(0, 5);

                        return {
                            time: `${jamMulai} - ${jamAkhir}`,
                            available: false // Karena ini berasal dari DB, artinya sudah ter-booking
                        };
                    });

                    // Masukkan jadwal dari DB ke dalam state lapangan
                    return { ...court, schedule: newSchedule };
                });

                setCourts(updatedCourts);
            }
        } catch (error) {
            console.error("Gagal mengambil data jadwal dari API:", error);
        }
    };

    useEffect(() => {
        fetchJadwalHariIni();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <section id="jadwal" className="bg-gray-50 py-24">
            <div className="max-w-7xl mx-auto px-6">
                
                {/* Header */}
                <div className="text-center max-w-3xl mx-auto">
                    <span className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold">
                        <CalendarDays size={18} />
                        Jadwal Lapangan
                    </span>
                    <h2 className="mt-6 text-4xl font-black text-gray-900">
                        Jadwal Terisi Hari Ini
                    </h2>
                    <p className="mt-5 text-gray-600 leading-8">
                        Berikut adalah daftar jam yang sudah direservasi oleh pelanggan lain pada hari ini. 
                        Silakan pilih jam di luar jadwal berikut.
                    </p>
                </div>

                {/* Card Lapangan */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-16">
                    {courts.map((court, index) => (
                        <div
                            key={index}
                            className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition duration-300 overflow-hidden flex flex-col"
                        >
                            <div className="bg-green-700 text-white p-6">
                                <h3 className="text-2xl font-bold">{court.name}</h3>
                                <p className="text-green-100 mt-1">{court.type}</p>
                                <p className="mt-3 text-yellow-300 font-semibold">{court.price}</p>
                            </div>

                            <div className="p-6 space-y-4 flex-grow">
                                {/* 3. Kondisi jika jadwal kosong vs ada isinya */}
                                {court.schedule.length > 0 ? (
                                    court.schedule.map((item, i) => (
                                        <div
                                            key={i}
                                            className="flex justify-between items-center border-b pb-3 last:border-b-0 last:pb-0"
                                        >
                                            <div className="flex items-center gap-2">
                                                <Clock3 size={18} className="text-gray-500" />
                                                <span className="text-sm font-medium">{item.time}</span>
                                            </div>
                                            <span className="flex items-center gap-1 text-red-500 font-semibold text-sm">
                                                <XCircle size={16} />
                                                Terisi
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center py-4 text-gray-400">
                                        <CheckCircle2 size={32} className="text-green-500 mb-2 opacity-50" />
                                        <p className="text-sm">Belum ada reservasi.</p>
                                        <p className="text-xs">Tersedia seharian penuh!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}