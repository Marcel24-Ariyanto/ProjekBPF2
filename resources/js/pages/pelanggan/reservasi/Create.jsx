import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function FormReservasiCustomer() {
    const navigate = useNavigate();
    const location = useLocation();

    // Mengambil tanggal hari ini dengan format YYYY-MM-DD
    const getTodayDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Master Data Lapangan dari Database
    const [dbLapangan, setDbLapangan] = useState([]);
    const [loadingData, setLoadingData] = useState(true);

    // State Utama Form Reservasi (Khusus Pelanggan)
    const [formData, setFormData] = useState({
        lapangan: '', // Menyimpan ID Lapangan (id_lapangan)
        jamMulai: '',
        jamAkhir: '',
        tanggalMain: getTodayDate(),
        statusReservasi: 'Pending', // Otomatis & Terkunci "Pending"
        statusPembayaran: 'Belum Bayar', // Otomatis untuk pelanggan baru booking
        jenisPembayaran: 'Transfer',
    });

    // Ambil hargaPerJam secara dinamis berdasarkan lapangan yang dipilih
    const [hargaPerJam, setHargaPerJam] = useState(0);
    const [totalHarga, setTotalHarga] = useState(0);

    // Efek 1: Deteksi perubahan lapangan untuk menentukan Harga Per Jam
    useEffect(() => {
        if (formData.lapangan && dbLapangan.length > 0) {
            const lapanganTerpilih = dbLapangan.find(lap => lap.id_lapangan.toString() === formData.lapangan.toString());
            if (lapanganTerpilih && lapanganTerpilih.harga_per_jam) {
                setHargaPerJam(Number(lapanganTerpilih.harga_per_jam));
            } else {
                setHargaPerJam(0);
            }
        } else {
            setHargaPerJam(0);
        }
    }, [formData.lapangan, dbLapangan]);

    // Efek 2: Hitung Total Harga Otomatis berdasarkan selisih jam
    useEffect(() => {
        if (formData.jamMulai && formData.jamAkhir && hargaPerJam > 0) {
            const [jamMulai, menitMulai] = formData.jamMulai.split(':').map(Number);
            const [jamAkhir, menitAkhir] = formData.jamAkhir.split(':').map(Number);
            
            const totalMenitMulai = (jamMulai * 60) + menitMulai;
            const totalMenitAkhir = (jamAkhir * 60) + menitAkhir;
            
            if (totalMenitAkhir > totalMenitMulai) {
                const durasiJam = (totalMenitAkhir - totalMenitMulai) / 60; 
                setTotalHarga(durasiJam * hargaPerJam);
            } else {
                setTotalHarga(0);
            }
        } else {
            setTotalHarga(0);
        }
    }, [formData.jamMulai, formData.jamAkhir, hargaPerJam]);

    // Fetch Master Data Lapangan dari Database
    useEffect(() => {
        const controller = new AbortController();
        const fetchLapanganData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const resLapangan = await fetch('http://127.0.0.1:8000/api/lapangan-list', {
                    signal: controller.signal,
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
                if (error.name !== 'AbortError') {
                    console.error("Gagal memuat data lapangan:", error);
                }
            } finally {
                setLoadingData(false);
            }
        };

        fetchLapanganData();
        return () => controller.abort();
    }, [navigate]);

    // Sinkronisasi data operan klik jadwal dari halaman dashboard sebelumnya
    useEffect(() => {
        if (location.state && dbLapangan.length > 0) {
            const { jam, id_lapangan, lapangan, tanggal } = location.state;
            
            let mulai = '';
            let akhir = '';

            if (jam && jam.includes(' - ')) {
                const splitJam = jam.split(' - ');
                mulai = splitJam[0].trim();
                akhir = splitJam[1].trim();
            }

            let finalLapanganId = '';
            if (id_lapangan) {
                finalLapanganId = id_lapangan.toString();
            } else if (lapangan) {
                const ketemu = dbLapangan.find(lap => lap.nama_lapangan.toLowerCase() === lapangan.toLowerCase());
                if (ketemu) finalLapanganId = ketemu.id_lapangan.toString();
            }

            setFormData((prev) => ({
                ...prev,
                tanggalMain: tanggal || prev.tanggalMain,
                lapangan: finalLapanganId,
                jamMulai: mulai || prev.jamMulai,
                jamAkhir: akhir || prev.jamAkhir
            }));
        }
    }, [location.state, dbLapangan]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const [jamMulai, menitMulai] = formData.jamMulai.split(':').map(Number);
        const [jamAkhir, menitAkhir] = formData.jamAkhir.split(':').map(Number);

        const totalMenitMulai = (jamMulai * 60) + menitMulai;
        const totalMenitAkhir = (jamAkhir * 60) + menitAkhir;

        if (totalMenitAkhir <= totalMenitMulai) {
            alert('⚠️ Jam Akhir harus lebih besar dari Jam Mulai!');
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            alert('⚠️ Silakan login terlebih dahulu.');
            navigate('/login');
            return;
        }

        try {
            const payload = {
                ...formData,
                totalHarga
            };

            const response = await fetch('http://127.0.0.1:8000/api/reservasiPelanggan', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

            const rawResponse = await response.text();
            let result = {};

            try {
                result = JSON.parse(rawResponse);
            } catch (err) {
                alert("Server tidak mengembalikan respons yang valid.");
                return;
            }

            if (response.ok) {
                alert('🎉 Pemesanan Berhasil Diajukan! Menunggu konfirmasi admin.');
                navigate('/pelanggan/dashboard'); // Diarahkan kembali ke dashboard pelanggan
            } else {
                alert(result.message || 'Terjadi kesalahan saat memproses booking.');
            }

        } catch (error) {
            alert('Gagal terhubung ke server.\n' + error.message);
        }
    };

    if (loadingData) {
        return (
            <div className="bg-white p-12 text-center text-xs text-gray-400 font-semibold rounded-xl border border-gray-100 shadow-smAda">
                🔄 Memproses sistem booking...
            </div>
        );
    }

    return (
        <div className="max-w-xl bg-white p-5 sm:p-7 rounded-2xl shadow-sm border border-gray-100 mx-auto my-4">
            {/* Header */}
            <div className="flex items-center gap-3 mb-5 border-b border-gray-100 pb-3">
                <button type="button" onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 text-xl transition-colors">←</button>
                <div>
                    <h2 className="text-base sm:text-xl font-black text-gray-800 uppercase tracking-wide">Form Booking Lapangan</h2>
                    <p className="text-[10px] sm:text-xs text-gray-400 font-semibold">Isi jadwal sewa lapangan pilihan Anda</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* RINGKASAN HARGA */}
                <div className="grid grid-cols-2 gap-2 bg-emerald-50/40 p-3 rounded-xl border border-emerald-100/60 text-center sm:text-left">
                    <div className="p-1">
                        <span className="block text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-gray-400 mb-0.5">Harga / Jam</span>
                        <span className="text-xs sm:text-sm font-bold text-gray-700">
                            {hargaPerJam > 0 ? `Rp ${hargaPerJam.toLocaleString('id-ID')}` : '- Pilih Lapangan -'}
                        </span>
                    </div>
                    <div className="p-1 border-l border-emerald-200/60">
                        <span className="block text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-gray-400 mb-0.5">Total Pembayaran</span>
                        <span className="text-base sm:text-lg font-black text-[#053E2E]">Rp {totalHarga.toLocaleString('id-ID')}</span>
                    </div>
                </div>

                {/* Input Fields */}
                <div className="space-y-3.5">
                    
                    {/* Pilih Lapangan */}
                   <div>
    <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Pilih Lapangan</label>
    <select 
        required
        value={formData.lapangan}
        onChange={(e) => setFormData({ ...formData, lapangan: e.target.value })}
        className="w-full p-2.5 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-gray-700 transition-all"
    >
        <option value="">-- Lapangan Tersedia --</option>
        {dbLapangan.map((lap) => {
            // Cek apakah status lapangan bernilai Perbaikan atau Maintenance
            const isPerbaikan = lap.status === 'Perbaikan' || lap.status === 'Maintenance';

            return (
                <option 
                    key={lap.id_lapangan} 
                    value={lap.id_lapangan.toString()}
                    disabled={isPerbaikan} // Mengunci opsi jika lapangan sedang rusak
                >
                    {lap.nama_lapangan} {isPerbaikan ? ' ⚠️ (Sedang Perbaikan)' : ''}
                </option>
            );
        })}
    </select>
</div>

                    {/* Tanggal Main */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Tanggal Main</label>
                        <input 
                            type="date" required
                            value={formData.tanggalMain}
                            onChange={(e) => setFormData({ ...formData, tanggalMain: e.target.value })}
                            className="w-full p-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-gray-700 transition-all"
                        />
                    </div>

                    {/* Grid Jam Mulai & Akhir */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Jam Mulai</label>
                            <input
                                type="time" required
                                value={formData.jamMulai}
                                onChange={(e) => setFormData({ ...formData, jamMulai: e.target.value })}
                                className="w-full p-2.5 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-[#053E2E] transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Jam Akhir</label>
                            <input
                                type="time" required
                                value={formData.jamAkhir}
                                onChange={(e) => setFormData({ ...formData, jamAkhir: e.target.value })}
                                className="w-full p-2.5 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-[#053E2E] transition-all"
                            />
                        </div>
                    </div>

                    {/* Jenis Pembayaran */}
                    
                </div>

                {/* Tombol Aksi */}
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                    <button 
                        type="button" 
                        onClick={() => navigate(-1)} 
                        className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        Batal
                    </button>
                    <button 
                        type="submit" 
                        className="px-5 py-2 bg-[#053E2E] text-white rounded-xl text-xs font-bold shadow-sm hover:bg-[#043326] transition-all"
                    >
                        Ajukan Booking
                    </button>
                </div>
            </form>
        </div>
    );
}