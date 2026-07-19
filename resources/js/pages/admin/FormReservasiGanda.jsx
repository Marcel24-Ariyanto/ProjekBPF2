import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function FormReservasiGanda() {
    const navigate = useNavigate();
    const location = useLocation();
    const dropdownRef = useRef(null);

    const getTodayDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [dbUsers, setDbUsers] = useState([]);
    const [dbLapangan, setDbLapangan] = useState([]);
    const [loadingData, setLoadingData] = useState(true);
    const [searchUserQuery, setSearchUserQuery] = useState('');
    const [showUserDropdown, setShowUserDropdown] = useState(false);

    const [customerData, setCustomerData] = useState({
        idUser: '',
        nama: '',
        statusReservasi: 'Pending',
        statusPembayaran: 'Belum Bayar',
        jenisPembayaran: 'Transfer',
    });

    const [currentFormat, setCurrentFormat] = useState({
        lapangan: '',
        tanggalMain: getTodayDate(),
        jamMulai: '',
        jamAkhir: '',
    });

    const [bookedCourts, setBookedCourts] = useState([]);

    useEffect(() => {
        const fetchMasterData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const [resUsers, resLapangan] = await Promise.all([
                    fetch('http://127.0.0.1:8000/api/users-list', {
                        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                    }),
                    fetch('http://127.0.0.1:8000/api/lapangan-list', {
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
                console.error("Gagal memuat master data database:", error);
                alert("Gagal mengambil data referensi dari server.");
            } finally { // Perbaikan: Kata kunci 'finally' yang benar
                setLoadingData(false);
            }
        };

        fetchMasterData();
    }, [navigate]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowUserDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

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

    useEffect(() => {
        if (location.state && dbLapangan.length > 0) {
            const rawJam = location.state.jam || ''; 
            let mulai = '';
            let akhir = '';

            if (rawJam.includes(' - ')) {
                const splitJam = rawJam.split(' - ');
                mulai = splitJam[0].trim();
                akhir = splitJam[1].trim();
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

    const handleSelectUser = (user) => {
        setCustomerData({
            ...customerData,
            idUser: user.id,
            nama: user.nama_lengkap
        });
        setSearchUserQuery(`${user.nama_lengkap} (ID: ${user.id})`);
        setShowUserDropdown(false);
    };

    const filteredUsers = dbUsers.filter(user => 
        user.id.toString().includes(searchUserQuery) ||
        user.nama_lengkap.toLowerCase().includes(searchUserQuery.toLowerCase()) ||
        user.username.toLowerCase().includes(searchUserQuery.toLowerCase())
    );

    const handleAddCourt = () => {
        if (!currentFormat.lapangan || !currentFormat.jamMulai || !currentFormat.jamAkhir) {
            alert('Silakan lengkapi Lapangan, Jam Mulai, dan Jam Akhir terlebih dahulu!');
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
        
        setCurrentFormat({
            ...currentFormat,
            lapangan: '',
            jamMulai: '',
            jamAkhir: '',
        });
    };

    const handleRemoveCourt = (id) => {
        setBookedCourts(bookedCourts.filter(item => item.id !== id));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const isUserValid = dbUsers.some(u => u.id.toString() === customerData.idUser.toString());
        if (!isUserValid) {
            alert('⚠️ ID User wajib dipilih dari data dropdown yang terdaftar!');
            return;
        }

        if (bookedCourts.length === 0) {
            alert('Minimal harus ada 1 lapangan yang dimasukkan ke dalam daftar booking!');
            return;
        }
        
        const finalPayload = {
            ...customerData,
            totalBayar: grandTotal,
            rincianBooking: bookedCourts
        };

        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://127.0.0.1:8000/api/reservasi-multi', {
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
                alert(`🎉 Berhasil Menyimpan Reservasi untuk ${bookedCourts.length} Lapangan!`);
                navigate('/admin/reservasi');
            } else {
                alert(result.message || 'Gagal menyimpan transaksi reservasi.');
            }
        } catch (error) {
            console.error(error);
            alert('Terjadi kesalahan koneksi ke server.');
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
        <div className="max-w-3xl bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 mx-auto my-2">
            <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-2.5">
                <button type="button" onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 text-xl transition-colors">←</button>
                <div>
                    <h2 className="text-base sm:text-lg font-black text-gray-800 uppercase tracking-wide">Form Booking Multi-Lapangan (Admin)</h2>
                    <p className="text-[10px] sm:text-xs text-gray-400 font-semibold">Sewa beberapa lapangan & jam sekaligus dalam 1 reservasi</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100 space-y-3">
                    <h3 className="text-xs font-bold uppercase text-[#053E2E] tracking-wider">👤 Data Pelanggan & Status</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="relative" ref={dropdownRef}>
                            <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1 tracking-wide">Cari Pelanggan</label>
                            <input 
                                type="text" required
                                placeholder="Ketik nama atau ID..."
                                value={searchUserQuery}
                                onChange={(e) => {
                                    setSearchUserQuery(e.target.value);
                                    setShowUserDropdown(true);
                                    if(e.target.value === '') {
                                        setCustomerData({...customerData, idUser: '', nama: ''});
                                    }
                                }}
                                onFocus={() => setShowUserDropdown(true)}
                                className="w-full p-2 border border-gray-200 rounded-lg text-xs sm:text-sm focus:border-[#053E2E] outline-none font-bold text-[#053E2E] bg-white transition-all"
                            />
                            {showUserDropdown && (
                                <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto divide-y divide-gray-50 text-xs">
                                    {filteredUsers.length === 0 ? (
                                        <div className="p-2.5 text-gray-400 italic">Data tidak ditemukan...</div>
                                    ) : (
                                        filteredUsers.map((user) => (
                                            <div 
                                                key={user.id}
                                                onClick={() => handleSelectUser(user)}
                                                className="p-2.5 hover:bg-gray-50 cursor-pointer text-left font-bold text-gray-700 flex justify-between items-center"
                                            >
                                                <span className="text-[#053E2E] bg-green-50/60 px-2 py-1 rounded-lg">
                                                    🆔 ID: {user.id}
                                                </span>
                                                <span className="text-gray-600 font-medium truncate max-w-[160px]">
                                                    {user.nama_lengkap} ({user.username})
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold uppercase text-gray-400 mb-1">Nama Pemesan (Terpilih)</label>
                            <div className="w-full p-2 bg-gray-100/70 border border-gray-200 rounded-lg text-xs sm:text-sm font-bold text-gray-700 min-h-[34px] flex items-center shadow-inner">
                                {customerData.nama ? (
                                    <span className="text-gray-800">👤 {customerData.nama} (ID: {customerData.idUser})</span>
                                ) : (
                                    <span className="text-gray-400 font-normal italic">Silakan cari & pilih pelanggan di sebelah kiri</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-3 border border-dashed border-gray-200 rounded-xl bg-white space-y-3">
                    <h3 className="text-xs font-bold uppercase text-amber-600 tracking-wider">🏸 Atur Slot Lapangan</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="col-span-2 sm:col-span-1">
    <label className="block text-[10px] font-bold text-gray-400 mb-0.5 uppercase">Pilih Lapangan</label>
    <select 
        value={currentFormat.lapangan}
        onChange={(e) => setCurrentFormat({ ...currentFormat, lapangan: e.target.value })}
        className="w-full p-2 border border-gray-200 bg-gray-50/50 rounded-lg text-xs outline-none focus:border-[#053E2E] font-medium"
    >
        <option value="">-- Pilih --</option>
        {dbLapangan.map((lap) => {
            // Cek apakah status lapangan bernilai Perbaikan atau Maintenance
            const isPerbaikan = lap.status === 'Perbaikan' || lap.status === 'Maintenance';

            return (
                <option 
                    key={lap.id_lapangan || lap.id} 
                    value={lap.nama_lapangan}
                    disabled={isPerbaikan} // Menonaktifkan pilihan jika true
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
                                className="w-full p-1.5 border border-gray-200 bg-gray-50/50 rounded-lg text-xs font-semibold outline-none focus:border-[#053E2E]"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-0.5 uppercase">Mulai</label>
                            <input 
                                type="time"
                                value={currentFormat.jamMulai}
                                onChange={(e) => setCurrentFormat({ ...currentFormat, jamMulai: e.target.value })}
                                className="w-full p-1.5 border border-gray-200 bg-gray-50/50 rounded-lg text-xs font-bold outline-none text-[#053E2E] focus:border-[#053E2E]"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-0.5 uppercase">Akhir</label>
                            <input 
                                type="time"
                                value={currentFormat.jamAkhir}
                                onChange={(e) => setCurrentFormat({ ...currentFormat, jamAkhir: e.target.value })}
                                className="w-full p-1.5 border border-gray-200 bg-gray-50/50 rounded-lg text-xs font-bold outline-none text-[#053E2E] focus:border-[#053E2E]"
                            />
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleAddCourt}
                        className="w-full py-2 bg-amber-50 text-amber-700 hover:bg-amber-100/70 text-xs font-black rounded-xl border border-amber-200/60 transition-all uppercase tracking-wide"
                    >
                        ➕ Masukkan ke Daftar Booking
                    </button>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <div className="bg-[#053E2E] px-3 py-2 text-white flex justify-between items-center">
                        <span className="text-xs font-bold uppercase tracking-wider">🛒 Daftar Lapangan Terpilih ({bookedCourts.length})</span>
                        <span className="text-xs font-black bg-white/20 px-2 py-0.5 rounded text-yellow-300">Harga Dinamis Bawaan Lapangan</span>
                    </div>
                    {bookedCourts.length === 0 ? (
                        <div className="p-6 text-center text-xs text-gray-400 italic">Belum ada lapangan yang dimasukkan. Pilih slot di atas lalu klik tambah.</div>
                    ) : (
                        <div className="divide-y divide-gray-100 max-h-48 overflow-y-auto">
                            {bookedCourts.map((item) => (
                                <div key={item.id} className="p-3 flex items-center justify-between gap-2 text-xs hover:bg-gray-50/50 transition-colors">
                                    <div className="space-y-0.5">
                                        <p className="font-bold text-gray-800">{item.lapangan}</p>
                                        <p className="text-[11px] text-gray-400 font-medium">
                                            📅 {item.tanggalMain.split('-').reverse().join('/')} | ⏰ {item.jamMulai} - {item.jamAkhir} ({item.durasi} Jam) <span className="text-amber-600 font-semibold">@Rp {item.hargaPerJam.toLocaleString('id-ID')}</span>
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-[#053E2E]">Rp {item.subTotal.toLocaleString('id-ID')}</span>
                                        <button 
                                            type="button" 
                                            onClick={() => handleRemoveCourt(item.id)}
                                            className="text-red-400 hover:text-red-600 font-bold p-1 text-sm"
                                            title="Hapus"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50/70 p-3 rounded-xl border border-gray-100">
                    <div className="space-y-2">
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-gray-400 mb-0.5">Status & Metode Pembayaran</label>
                            <div className="grid grid-cols-2 gap-1.5">
                                <select 
                                    value={customerData.statusPembayaran}
                                    onChange={(e) => setCustomerData({ ...customerData, statusPembayaran: e.target.value })}
                                    className="p-1.5 border border-gray-200 bg-white rounded-lg text-xs font-semibold outline-none"
                                >
                                    <option value="Belum Bayar">🔴 Belum Bayar</option>
                                    <option value="Lunas">🟢 Lunas</option>
                                </select>
                                <select 
                                    value={customerData.jenisPembayaran}
                                    onChange={(e) => setCustomerData({ ...customerData, jenisPembayaran: e.target.value })}
                                    className="p-1.5 border border-gray-200 bg-white rounded-lg text-xs font-semibold outline-none"
                                >
                                    <option value="Transfer">🏦 Transfer</option>
                                    <option value="Cash">💵 Cash</option>
                                </select>
                                
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col justify-center items-end border-t sm:border-t-0 sm:border-l border-gray-200 pt-2 sm:pt-0 sm:pl-4 text-right">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">Total Keseluruhan ({bookedCourts.reduce((s,i) => s+i.durasi, 0)} Jam)</span>
                        <span className="text-xl sm:text-2xl font-black text-[#053E2E]">Rp {grandTotal.toLocaleString('id-ID')}</span>
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                    <button 
                        type="button" 
                        onClick={() => navigate('/admin/reservasi')} 
                        className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-gray-600"
                    >
                        Batal
                    </button>
                    <button 
                        type="submit" 
                        className="px-6 py-2 bg-[#053E2E] text-white rounded-xl text-xs font-bold shadow-sm hover:bg-[#043326] transition-all"
                    >
                        Simpan Semua Reservasi ({bookedCourts.length})
                    </button>
                </div>
            </form>
        </div>
    );
}