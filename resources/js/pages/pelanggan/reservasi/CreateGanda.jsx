import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function FormReservasiPelanggan() {
    const navigate = useNavigate();
    const location = useLocation();

    const getTodayDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [dbLapangan, setDbLapangan] = useState([]);
    const [loadingData, setLoadingData] = useState(true);

    // Filter format current input lapangan
    const [currentFormat, setCurrentFormat] = useState({
        lapangan: '',
        tanggalMain: getTodayDate(),
        jamMulai: '',
        jamAkhir: '',
    });

    const [bookedCourts, setBookedCourts] = useState([]);

    // Hanya mengambil data lapangan yang tersedia
    useEffect(() => {
        const fetchMasterData = async () => {
            const token = localStorage.getItem('token');
            if (!token) { navigate('/login'); return; }

            try {
                const resLapangan = await fetch('http://127.0.0.1:8000/api/lapangan-list', {
                    headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                });

                if (resLapangan.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }

                const jsonLapangan = await resLapangan.json();
                if (jsonLapangan.success) setDbLapangan(jsonLapangan.data);

            } catch (error) {
                console.error("Gagal memuat data lapangan:", error);
                alert("Gagal mengambil data lapangan dari server.");
            } finally {
                setLoadingData(false);
            }
        };

        fetchMasterData();
    }, [navigate]);

    const calculateHours = (start, end) => {
        if (!start || !end) return 0;
        const [startHour, startMin] = start.split(':').map(Number);
        const [endHour, endMin] = end.split(':').map(Number);
        const totalStartMinutes = (startHour * 60) + (startMin || 0);
        const totalEndMinutes = (endHour * 60) + (endMin || 0);
        const diffMinutes = totalEndMinutes - totalStartMinutes;
        return diffMinutes > 0 ? diffMinutes / 60 : 0;
    };

    const grandTotal = bookedCourts.reduce((sum, item) => sum + item.subTotal, 0);

    // Tangkap data operan jika pelanggan klik dari jadwal/beranda utama
    useEffect(() => {
        if (location.state && dbLapangan.length > 0) {
            const rawJam = location.state.jam || ''; 
            let mulai = ''; let akhir = '';
            if (rawJam.includes(' - ')) {
                const splitJam = rawJam.split(' - ');
                mulai = splitJam[0].trim(); akhir = splitJam[1].trim();
            }
            const initialCourt = location.state.lapangan || '';
            
            if (initialCourt && mulai && akhir) {
                const hours = calculateHours(mulai, akhir);
                const lapanganData = dbLapangan.find(lap => lap.nama_lapangan === initialCourt);
                const hargaLapangan = lapanganData ? Number(lapanganData.harga_per_jam) : 0;

                setBookedCourts([
                    {
                        id: Date.now(),
                        lapangan: initialCourt,
                        tanggalMain: getTodayDate(),
                        jamMulai: mulai,
                        jamAkhir: akhir,
                        durasi: hours,
                        hargaPerJam: hargaLapangan, 
                        subTotal: hours * hargaLapangan
                    }
                ]);
            }
        }
    }, [location.state, dbLapangan]); 

    const handleAddCourt = () => {
        if (!currentFormat.lapangan || !currentFormat.jamMulai || !currentFormat.jamAkhir) {
            alert('Silakan lengkapi Lapangan dan Jam terlebih dahulu!');
            return;
        }
        const hours = calculateHours(currentFormat.jamMulai, currentFormat.jamAkhir);
        if (hours <= 0) {
            alert('Jam Akhir harus lebih besar daripada Jam Mulai!');
            return;
        }

        const lapanganTerpilih = dbLapangan.find(lap => lap.nama_lapangan === currentFormat.lapangan);
        const hargaLapangan = lapanganTerpilih ? Number(lapanganTerpilih.harga_per_jam) : 0;

        const newItem = {
            id: Date.now(),
            ...currentFormat,
            durasi: hours,
            hargaPerJam: hargaLapangan, 
            subTotal: hours * hargaLapangan
        };

        setBookedCourts([...bookedCourts, newItem]);
        setCurrentFormat({ ...currentFormat, lapangan: '', jamMulai: '', jamAkhir: '' });
    };

    const handleRemoveCourt = (id) => {
        setBookedCourts(bookedCourts.filter(item => item.id !== id));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (bookedCourts.length === 0) {
            alert('Minimal harus ada 1 lapangan yang dibooking!');
            return;
        }
        
        // PAYLOAD AMAN: Hanya mengirim data booking & total bayar.
        // ID User dan Status diurus oleh Backend via Token.
        const finalPayload = {
            totalBayar: grandTotal,
            jenisPembayaran: 'Transfer', // Default pelanggan sewaktu checkout
            rincianBooking: bookedCourts
        };

        const token = localStorage.getItem('token');
        try {
            // Arahkan ke endpoint khusus pelanggan (misal: /api/pelanggan/reservasi)
            const response = await fetch('http://127.0.0.1:8000/api/reservasiGandaPelanggan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(finalPayload)
            });

            const result = await response.json();
            if (response.ok) {
                alert(`🎉 Reservasi berhasil dibuat! Silakan lakukan pembayaran.`);
                navigate('/pelanggan/dashboard'); // Redirect ke riwayat pesanan user
            } else {
                alert(result.message || 'Gagal menyimpan reservasi.');
            }
        } catch (error) {
            console.error(error);
            alert('Terjadi kesalahan koneksi ke server.');
        }
    };

    if (loadingData) {
        return <div className="p-12 text-center text-xs text-gray-400 font-semibold">🔄 Memuat data lapangan...</div>;
    }

    return (
        <div className="max-w-3xl bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 mx-auto my-2">
            <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-2.5">
                <button type="button" onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 text-xl">←</button>
                <div>
                    <h2 className="text-base sm:text-lg font-black text-gray-800 uppercase tracking-wide">Form Reservasi Lapangan</h2>
                    <p className="text-[10px] sm:text-xs text-gray-400 font-semibold">Pilih lapangan dan jam bermain Anda</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Bagian Input Atur Slot Lapangan */}
                <div className="p-3 border border-dashed border-gray-200 rounded-xl bg-white space-y-3">
                    <h3 className="text-xs font-bold uppercase text-amber-600 tracking-wider">Atur Jadwal Main</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="col-span-2 sm:col-span-1">
    <label className="block text-[10px] font-bold text-gray-400 mb-0.5 uppercase">Lapangan</label>
    <select 
        value={currentFormat.lapangan}
        onChange={(e) => setCurrentFormat({ ...currentFormat, lapangan: e.target.value })}
        className="w-full p-2 border border-gray-200 bg-gray-50/50 rounded-lg text-xs outline-none"
    >
        <option value="">-- Pilih --</option>
        {dbLapangan.map((lap) => {
            // Cek jika status lapangan adalah perbaikan atau maintenance
            const isPerbaikan = lap.status === 'Perbaikan' || lap.status === 'Maintenance';

            return (
                <option 
                    key={lap.id} 
                    value={lap.nama_lapangan}
                    disabled={isPerbaikan} // Mengunci opsi agar tidak bisa dipilih
                >
                    {lap.nama_lapangan} (Rp {Number(lap.harga_per_jam).toLocaleString('id-ID')}/jam)
                    {isPerbaikan ? ' ⚠️ (Sedang Perbaikan)' : ''}
                </option>
            );
        })}
    </select>
</div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-0.5 uppercase">Tanggal</label>
                            <input 
                                type="date"
                                value={currentFormat.tanggalMain}
                                onChange={(e) => setCurrentFormat({ ...currentFormat, tanggalMain: e.target.value })}
                                className="w-full p-1.5 border border-gray-200 bg-gray-50/50 rounded-lg text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-0.5 uppercase">Mulai</label>
                            <input 
                                type="time"
                                value={currentFormat.jamMulai}
                                onChange={(e) => setCurrentFormat({ ...currentFormat, jamMulai: e.target.value })}
                                className="w-full p-1.5 border border-gray-200 bg-gray-50/50 rounded-lg text-xs font-bold"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-0.5 uppercase">Akhir</label>
                            <input 
                                type="time"
                                value={currentFormat.jamAkhir}
                                onChange={(e) => setCurrentFormat({ ...currentFormat, jamAkhir: e.target.value })}
                                className="w-full p-1.5 border border-gray-200 bg-gray-50/50 rounded-lg text-xs font-bold"
                            />
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleAddCourt}
                        className="w-full py-2 bg-amber-50 text-amber-700 hover:bg-amber-100/70 text-xs font-black rounded-xl border border-amber-200/60 uppercase"
                    >
                        ➕ Tambah ke Daftar Pilihan
                    </button>
                </div>

                {/* Daftar Keranjang Lapangan */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <div className="bg-[#053E2E] px-3 py-2 text-white text-xs font-bold uppercase">
                        🛒 Lapangan Yang Dipilih ({bookedCourts.length})
                    </div>
                    {bookedCourts.length === 0 ? (
                        <div className="p-6 text-center text-xs text-gray-400 italic">Belum ada jadwal yang dimasukkan.</div>
                    ) : (
                        <div className="divide-y divide-gray-100 max-h-48 overflow-y-auto">
                            {bookedCourts.map((item) => (
                                <div key={item.id} className="p-3 flex items-center justify-between gap-2 text-xs">
                                    <div>
                                        <p className="font-bold text-gray-800">{item.lapangan}</p>
                                        <p className="text-[11px] text-gray-400 font-medium">
                                            📅 {item.tanggalMain.split('-').reverse().join('/')} | ⏰ {item.jamMulai} - {item.jamAkhir} ({item.durasi} Jam)
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-[#053E2E]">Rp {item.subTotal.toLocaleString('id-ID')}</span>
                                        <button type="button" onClick={() => handleRemoveCourt(item.id)} className="text-red-400 hover:text-red-600 font-bold">🗑️</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Ringkasan Total */}
                <div className="flex justify-between items-center bg-gray-50/70 p-3 rounded-xl border border-gray-100">
                    <div className="text-xs text-gray-400 font-bold">METODE: TRANSFER BANK</div>
                    <div className="text-right">
                        <span className="block text-[10px] font-extrabold text-gray-400 uppercase">Total Bayar</span>
                        <span className="text-xl font-black text-[#053E2E]">Rp {grandTotal.toLocaleString('id-ID')}</span>
                    </div>
                </div>

                {/* Action Button */}
                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                    <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 text-xs font-bold text-gray-400">Batal</button>
                    <button type="submit" className="px-6 py-2 bg-[#053E2E] text-white rounded-xl text-xs font-bold hover:bg-[#043326]">
                        Konfirmasi Booking ({bookedCourts.length})
                    </button>
                </div>
            </form>
        </div>
    );
}