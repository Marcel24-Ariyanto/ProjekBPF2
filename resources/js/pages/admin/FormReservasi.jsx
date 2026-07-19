import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function FormReservasi() {
    const navigate = useNavigate();
    const location = useLocation();
    
    // Penambahan ref untuk mendeteksi klik di luar area pencarian user
    const userSearchRef = useRef(null);

    // Mengambil tanggal hari ini dengan format YYYY-MM-DD
    const getTodayDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // 1. Master Data dari Database
    const [dbUsers, setDbUsers] = useState([]);
    const [dbLapangan, setDbLapangan] = useState([]);
    const [loadingData, setLoadingData] = useState(true);

    // State bantuan untuk UI pencarian User
    const [searchUserQuery, setSearchUserQuery] = useState('');
    const [showUserDropdown, setShowUserDropdown] = useState(false);

    // 2. State Utama Form Reservasi
    const [formData, setFormData] = useState({
        idUser: '',
        nama: '', 
        lapangan: '', // Menyimpan ID Lapangan (id_lapangan)
        jamMulai: '',
        jamAkhir: '',
        tanggalMain: getTodayDate(),
        statusReservasi: 'Pending',
        statusPembayaran: 'Belum Bayar',
        jenisPembayaran: 'Transfer',
    });

    // Ambil hargaPerJam secara dinamis dari database berdasarkan lapangan yang dipilih
    const [hargaPerJam, setHargaPerJam] = useState(0);
    const [totalHarga, setTotalHarga] = useState(0);

    // Efek khusus untuk menutup dropdown user jika klik di luar area input pencarian
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userSearchRef.current && !userSearchRef.current.contains(event.target)) {
                setShowUserDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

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

    // Efek 2: Hitung Total Harga Otomatis berdasarkan selisih jam & hargaPerJam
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

    // 3. Fetch Master Data dari Database (Dengan AbortController)
    useEffect(() => {
        const controller = new AbortController();
        const fetchMasterData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const [resUsers, resLapangan] = await Promise.all([
                    fetch('http://127.0.0.1:8000/api/users-list', {
                        signal: controller.signal,
                        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                    }),
                    fetch('http://127.0.0.1:8000/api/lapangan-list', {
                        signal: controller.signal,
                        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                    })
                ]);

                if (resUsers.status === 401 || resLapangan.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }

                const jsonUsers = await resUsers.json();
                const jsonLapangan = await resLapangan.json();

                if (jsonUsers.success) setDbUsers(jsonUsers.data);
                if (jsonLapangan.success) setDbLapangan(jsonLapangan.data);

            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error("Gagal memuat master data database:", error);
                    alert("Gagal mengambil data referensi dari server.");
                }
            } finally {
                setLoadingData(false);
            }
        };

        fetchMasterData();
        return () => controller.abort(); // Cleanup fetch jika pindah halaman
    }, [navigate]);

    // 4. SINKRONISASI DATA OPERAN DARI STRUKTUR STATE YANG BARU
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

    // 5. Logika pilihan user
    const handleSelectUser = (user) => {
        setFormData({
            ...formData,
            idUser: user.id,
            nama: user.nama_lengkap
        });
        setSearchUserQuery(user.id.toString()); 
        setShowUserDropdown(false);
    };

    const filteredUsers = dbUsers.filter(user => 
        user.id.toString().includes(searchUserQuery) ||
        user.nama_lengkap.toLowerCase().includes(searchUserQuery.toLowerCase()) ||
        user.username.toLowerCase().includes(searchUserQuery.toLowerCase())
    );

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isUserValid = dbUsers.some(
        u => u.id.toString() === formData.idUser.toString()
    );

    if (!isUserValid) {
        alert('⚠️ ID User wajib dipilih dari data database yang terdaftar!');
        return;
    }

    const [jamMulai, menitMulai] =
        formData.jamMulai.split(':').map(Number);

    const [jamAkhir, menitAkhir] =
        formData.jamAkhir.split(':').map(Number);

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

        console.log("DATA DIKIRIM:");
        console.log(payload);

        const response = await fetch(
            'http://127.0.0.1:8000/api/reservasi',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            }
        );

        console.log("STATUS:", response.status);
        console.log("CONTENT TYPE:", response.headers.get("content-type"));

        const rawResponse = await response.text();

        console.log("RAW RESPONSE:");
        console.log(rawResponse);

        let result = {};

        try {
            result = JSON.parse(rawResponse);
        } catch (err) {
            console.error("Response bukan JSON!");
            console.error(rawResponse);

            alert(
                "Server tidak mengembalikan JSON.\n\n" +
                "Lihat tab Console dan kirim isi RAW RESPONSE."
            );

            return;
        }

        if (response.ok) {
            alert('🎉 Data Reservasi Berhasil Disimpan!');
            navigate('/admin/reservasi');
        } else {
            alert(
                result.message ||
                'Terjadi kesalahan saat menyimpan data.'
            );
        }

    } catch (error) {
        console.error(error);

        alert(
            'Gagal terhubung ke server.\n' +
            error.message
        );
    }
};

    if (loadingData) {
        return (
            <div className="bg-white p-12 text-center text-xs text-gray-400 font-semibold rounded-xl border border-gray-100 shadow-sm">
                🔄 Menghubungkan ke database & memuat data referensi...
            </div>
        );
    }

    return (
        <div className="max-w-2xl bg-white p-4 sm:p-7 rounded-2xl shadow-sm border border-gray-100 mx-auto my-2">
            {/* Header */}
            <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-2.5">
                <button type="button" onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 text-xl transition-colors">←</button>
                <div>
                    <h2 className="text-base sm:text-xl font-black text-gray-800 uppercase tracking-wide">Form Pemesanan</h2>
                    <p className="text-[10px] sm:text-xs text-gray-400 font-semibold">Rincian sewa GOR Garuda 99</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* RINGKASAN HARGA */}
                <div className="grid grid-cols-2 gap-2 bg-gray-50/80 p-3 rounded-xl border border-gray-100 text-center sm:text-left">
                    <div className="p-1">
                        <span className="block text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-gray-400 mb-0.5">Harga / Jam</span>
                        <span className="text-sm sm:text-base font-bold text-gray-700">
                            {hargaPerJam > 0 ? `Rp ${hargaPerJam.toLocaleString('id-ID')}` : '- Pilih Lapangan -'}
                        </span>
                    </div>
                    <div className="p-1 border-l border-gray-200">
                        <span className="block text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-gray-400 mb-0.5">Total Estimasi</span>
                        <span className="text-base sm:text-lg font-black text-[#053E2E]">Rp {totalHarga.toLocaleString('id-ID')}</span>
                    </div>
                </div>

                {/* Grid Input Form */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    
                    {/* ID User */}
                    <div className="relative" ref={userSearchRef}>
                        <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Cari ID Pelanggan</label>
                        <input 
                            type="text" required
                            placeholder="Ketik ID atau nama..."
                            value={searchUserQuery}
                            onChange={(e) => {
                                setSearchUserQuery(e.target.value);
                                setShowUserDropdown(true);
                                if(formData.idUser) setFormData({...formData, idUser: '', nama: ''});
                            }}
                            onFocus={() => setShowUserDropdown(true)}
                            className="w-full p-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-[#053E2E] transition-all"
                        />
                        
                        {showUserDropdown && searchUserQuery && (
                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto divide-y divide-gray-50 text-xs">
                                {filteredUsers.length === 0 ? (
                                    <div className="p-2.5 text-gray-400 italic">ID tidak ditemukan...</div>
                                ) : (
                                    filteredUsers.map((user) => (
                                        <div 
                                            key={user.id}
                                            onClick={() => handleSelectUser(user)}
                                            className="p-2.5 hover:bg-gray-50 cursor-pointer text-left font-bold text-gray-700 flex justify-between items-center"
                                        >
                                            <span className="text-[#053E2E] bg-green-50/60 px-2 py-1 rounded-lg">
                                                🆔 ID User: {user.id}
                                            </span>
                                            <span className="text-gray-400 font-normal text-[10px] truncate max-w-[140px]">
                                                {user.nama_lengkap}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Nama Pemesan */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Nama Pemesan (Otomatis)</label>
                        <div className="w-full p-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-xs sm:text-sm font-bold text-gray-700 min-h-[38px] flex items-center shadow-inner">
                            {formData.nama ? (
                                <span className="text-gray-800">👤 {formData.nama}</span>
                            ) : (
                                <span className="text-gray-400 font-normal italic">Silakan pilih ID pelanggan</span>
                            )}
                        </div>
                    </div>

                    {/* Pilih Lapangan */}
                   {/* Pilih Lapangan */}
<div>
    <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Pilih Lapangan</label>
    <select 
        required
        value={formData.lapangan}
        onChange={(e) => setFormData({ ...formData, lapangan: e.target.value })}
        className="w-full p-2.5 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-gray-700 transition-all"
    >
        <option value="">-- Pilih Lapangan --</option>
        {dbLapangan.map((lap) => {
            // Cek apakah status lapangan adalah perbaikan / maintenance
            // (Sesuaikan nilai string 'Perbaikan' dengan yang ada di database Anda)
            const isPerbaikan = lap.status === 'Perbaikan';

            return (
                <option 
                    key={lap.id_lapangan} 
                    value={lap.id_lapangan.toString()}
                    disabled={isPerbaikan} // Menonaktifkan pilihan jika true
                >
                    {lap.nama_lapangan} {isPerbaikan ? '⚠️ (Sedang Perbaikan)' : ''}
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

                    {/* Input Jam Mulai */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Jam Mulai</label>
                        <input
                            type="time" required
                            value={formData.jamMulai}
                            onChange={(e) => setFormData({ ...formData, jamMulai: e.target.value })}
                            className="w-full p-2.5 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-[#053E2E] transition-all"
                        />
                    </div>

                    {/* Input Jam Akhir */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Jam Akhir</label>
                        <input
                            type="time" required
                            value={formData.jamAkhir}
                            onChange={(e) => setFormData({ ...formData, jamAkhir: e.target.value })}
                            className="w-full p-2.5 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-[#053E2E] transition-all"
                        />
                    </div>

                    {/* Status Reservasi */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Status Reservasi</label>
                        <select 
                            value={formData.statusReservasi}
                            onChange={(e) => setFormData({ ...formData, statusReservasi: e.target.value })}
                            className="w-full p-2.5 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-gray-700 transition-all"
                        >
                            <option value="Pending">Pending</option>
                            <option value="Disetujui">Disetujui</option>
                            <option value="Dibatalkan">Dibatalkan</option>
                        </select>
                    </div>

                    {/* Status Pembayaran */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Status Pembayaran</label>
                        <select 
                            value={formData.statusPembayaran}
                            onChange={(e) => setFormData({ ...formData, statusPembayaran: e.target.value })}
                            className="w-full p-2.5 border border-gray-200 bg-white rounded-xl text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-gray-700 transition-all"
                        >
                            <option value="Belum Bayar">🔴 Belum Bayar</option>
                            <option value="Lunas">🟢 Lunas</option>
                        </select>
                    </div>

                    {/* Jenis Pembayaran */}
                    <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Jenis Pembayaran</label>
                        <div className="grid grid-cols-2 gap-2">
                            {['Transfer', 'Cash'].map((type) => (
                                <label 
                                    key={type} 
                                    className={`p-2.5 border rounded-xl text-center text-xs font-bold cursor-pointer transition-all ${
                                        formData.jenisPembayaran === type 
                                            ? 'border-[#053E2E] bg-green-50/40 text-[#053E2E]' 
                                            : 'border-gray-200 text-gray-400 hover:bg-gray-50'
                                    }`}
                                >
                                    <input 
                                        type="radio" 
                                        name="jenisPembayaran"
                                        value={type}
                                        checked={formData.jenisPembayaran === type}
                                        onChange={(e) => setFormData({ ...formData, jenisPembayaran: e.target.value })}
                                        className="sr-only"
                                    />
                                    <span className="block text-[11px] sm:text-xs">
                                        {type === 'Transfer' ? '🏦 ' : '💵 '} {type}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Tombol Aksi */}
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                    <button 
                        type="button" 
                        onClick={() => navigate('/admin/reservasi')} 
                        className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        Batal
                    </button>
                    <button 
                        type="submit" 
                        className="px-5 py-2 bg-[#053E2E] text-white rounded-xl text-xs font-bold shadow-sm hover:bg-[#043326] transition-all"
                    >
                        Simpan Reservasi
                    </button>
                </div>
            </form>
        </div>
    );
}