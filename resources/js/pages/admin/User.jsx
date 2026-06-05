import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

export default function User() {
    const navigate = useNavigate();
    
    // State Utama
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // State untuk Pagination Laravel
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [totalEntries, setTotalEntries] = useState(0);

    // State untuk Statistik Keseluruhan
    const [totalAdmin, setTotalAdmin] = useState(0);
    const [totalPelanggan, setTotalPelanggan] = useState(0);

    // State untuk Filter dan Search
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRole, setSelectedRole] = useState('Semua');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // 1. Efek Debounce: Tunggu user selesai mengetik selama 500ms
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchQuery);
        }, 500);

        return () => clearTimeout(handler);
    }, [searchQuery]);

    // 2. Setiap kali filter pencarian atau role berubah, reset halaman kembali ke 1
    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch, selectedRole]);

    // 3. Fungsi Ambil Data (Dibungkus useCallback agar referensi memorinya stabil)
    const fetchUsers = useCallback(async (page, search = '', role = 'Semua') => {
        const token = localStorage.getItem('token');
        
        // REVISI: Jika token tidak ada, langsung hentikan request dan tendang ke login
        if (!token) {
            setLoading(false);
            navigate('/login');
            return;
        }

        setLoading(true);
        try {
            const url = `http://127.0.0.1:8000/api/users?page=${page}&search=${encodeURIComponent(search)}&role=${role}`;

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Memastikan token terkirim
                }
            });
            
            // REVISI: Penanganan jika server merespons 401 (Unauthorized) akibat token expired/invalid
            if (response.status === 401) {
                localStorage.removeItem('token'); // Bersihkan token rusak
                alert("Sesi Anda telah berakhir atau tidak sah. Silakan login kembali.");
                navigate('/login');
                return;
            }

            const result = await response.json();
            
            if (response.ok && result.success) {
                setUsers(result.data.data || []); 
                setCurrentPage(result.data.current_page || 1);
                setLastPage(result.data.last_page || 1);
                setTotalEntries(result.data.total || 0);

                setTotalAdmin(result.total_admin || 0);
                setTotalPelanggan(result.total_pelanggan || 0);
            } else {
                alert(result.message || "Gagal mengambil data dari server.");
            }
        } catch (error) {
            console.error("Error koneksi API:", error);
            alert("Tidak dapat terhubung ke server Laravel.");
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    // 4. Efek Pengambil Data Utama
    useEffect(() => {
        const token = localStorage.getItem('token');
        
        if (!token) {
            navigate('/login'); 
            return;
        }

        fetchUsers(currentPage, debouncedSearch, selectedRole);
    }, [currentPage, debouncedSearch, selectedRole, fetchUsers, navigate]);

    const handleEdit = (user) => {
        navigate(`/admin/pengguna/edit/${user.id}`);
    };

    // 5. Fungsi Render Angka Pagination yang Lebih Pintar
    const renderPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(lastPage, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => setCurrentPage(i)}
                    className={`relative inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        currentPage === i
                            ? 'bg-[#053E2E] text-white shadow-sm'
                            : 'bg-white text-gray-600 border border-gray-200 hover:border-[#053E2E] hover:text-[#053E2E]'
                    }`}
                >
                    {i}
                </button>
            );
        }
        return pages;
    };

    return (
        <div className="space-y-6">
            {/* HEADER HALAMAN */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-[#053E2E] md:text-3xl text-2xl font-black uppercase tracking-wide">Data Pengguna & Member</h1>
                    <p className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Kelola hak akses role admin dan pelanggan GOR</p>
                </div>
                <button 
                    onClick={() => navigate('/admin/pengguna/tambah')}
                    className="bg-[#FFD56A] text-[#053E2E] hover:bg-[#f3ca5c] px-5 py-2.5 rounded-xl text-xs font-black tracking-wide shadow-sm transition-all text-center shrink-0"
                >
                    ➕ Tambah Akun Baru
                </button>
            </div>

            {/* SEKSI CARD STATISTIK */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
                <div className="col-span-2 sm:col-span-1 bg-white rounded-xl border border-gray-200 sm:border-2 sm:border-[#334155] shadow-sm overflow-hidden flex flex-col justify-between">
                    <div className="bg-[#334155] px-3 py-1 sm:py-1.5">
                        <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-white">Total User</span>
                    </div>
                    <div className="p-2.5 sm:p-4 flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2 sm:block">
                            <div className="text-xl sm:text-3xl font-black text-gray-800 tracking-tight">{totalEntries.toLocaleString('id-ID')}</div>
                            <p className="text-[9px] sm:text-[11px] font-bold text-gray-400 sm:mt-1">Hasil Filter</p>
                        </div>
                        <div className="text-xl sm:text-3xl text-gray-400 p-1 sm:p-1.5 bg-gray-50 rounded-lg">👤</div>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 sm:border-2 sm:border-[#053E2E] shadow-sm overflow-hidden flex flex-col justify-between">
                    <div className="bg-[#053E2E] px-3 py-1 sm:py-1.5">
                        <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-white">Pelanggan</span>
                    </div>
                    <div className="p-2.5 sm:p-4 flex items-center justify-between bg-white">
                        <div className="flex items-center gap-1.5 sm:block">
                            <div className="text-xl sm:text-3xl font-black text-[#053E2E] tracking-tight">{totalPelanggan.toLocaleString('id-ID')}</div>
                            <p className="text-[9px] sm:text-[11px] font-bold text-gray-400 sm:mt-1">Member</p>
                        </div>
                        <div className="text-xl sm:text-3xl text-[#053E2E] p-1 sm:p-1.5 bg-emerald-50 rounded-lg">🟢</div>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 sm:border-2 sm:border-[#D9A13C] shadow-sm overflow-hidden flex flex-col justify-between">
                    <div className="bg-[#D9A13C] px-3 py-1 sm:py-1.5">
                        <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-white">Admin GOR</span>
                    </div>
                    <div className="p-2.5 sm:p-4 flex items-center justify-between bg-white">
                        <div className="flex items-center gap-1.5 sm:block">
                            <div className="text-xl sm:text-3xl font-black text-[#D9A13C] tracking-tight">{totalAdmin.toLocaleString('id-ID')}</div>
                            <p className="text-[9px] sm:text-[11px] font-bold text-gray-400 sm:mt-1">Staff</p>
                        </div>
                        <div className="text-xl sm:text-3xl text-[#D9A13C] p-1 sm:p-1.5 bg-amber-50 rounded-lg">🟡</div>
                    </div>
                </div>
            </div>

            {/* KONTROL PENCARIAN & FILTER ROLE */}
            <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 relative">
                    <input 
                        type="text"
                        placeholder="Cari ID, Nama, Username, No. Telepon..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-xs outline-none focus:border-[#053E2E] font-medium"
                    />
                    <span className="absolute left-2.5 top-2.5 text-xs text-gray-400">🔍</span>
                </div>

                <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase whitespace-nowrap hidden sm:block">Role:</label>
                    <select 
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="w-full p-2 border border-gray-200 bg-gray-50/50 rounded-lg text-xs font-bold text-gray-700 outline-none focus:border-[#053E2E]"
                    >
                        <option value="Semua">👥 Semua Role</option>
                        <option value="pelanggan">🟢 Hanya Pelanggan</option>
                        <option value="admin">🟡 Hanya Admin</option>
                    </select>
                </div>
            </div>

            {/* KONTEN UTAMA */}
            {loading ? (
                <div className="bg-white p-12 text-center text-xs text-gray-400 font-semibold rounded-xl border border-gray-100 shadow-sm">
                    🔄 Memuat data dari database...
                </div>
            ) : (
                <>
                    {/* A. Tampilan List Card - Mobile */}
                    <div className="block sm:hidden space-y-2.5">
                        {users.length === 0 ? (
                            <div className="bg-white p-6 text-center text-xs text-gray-400 italic rounded-xl border border-gray-100">Data pengguna tidak ditemukan.</div>
                        ) : (
                            users.map((user) => (
                                <div key={user.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm space-y-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] bg-gray-100 text-gray-600 font-bold px-1.5 py-0.5 rounded mr-1.5">ID-{user.id}</span>
                                            <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                                                user.role === 'admin' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'
                                            }`}>{user.role}</span>
                                            <h4 className="font-bold text-gray-800 text-sm mt-1">{user.nama_lengkap}</h4>
                                            <p className="text-[10px] text-gray-400">@{user.username}</p>
                                        </div>
                                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">Aktif</span>
                                    </div>
                                    
                                    <div className="text-[11px] text-gray-500 space-y-0.5 pt-1 border-t border-gray-50">
                                        <p>📱 {user.no_hp || '-'}</p>
                                        <p>✉️ {user.email || '-'}</p>
                                        <p>📍 <span className="truncate max-w-[150px] inline-block align-bottom">{user.alamat || '-'}</span></p>
                                    </div>

                                    <div className="flex justify-end pt-1.5 border-t border-gray-50 text-[11px] font-bold">
                                        <button 
                                            onClick={() => handleEdit(user)} 
                                            className="px-4 py-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                                        >
                                            ✏️ Edit Profil
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* B. Tampilan Tabel Desktop */}
                    <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-xs font-bold uppercase tracking-wider">
                                    <th className="p-3.5">ID / Nama / Username</th>
                                    <th className="p-3.5">Kontak</th>
                                    <th className="p-3.5">Alamat</th>
                                    <th className="p-3.5">Role</th>
                                    <th className="p-3.5 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="text-xs font-semibold text-gray-600 divide-y divide-gray-100">
                                {users.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="p-8 text-center text-gray-400 italic">Tidak ada data pengguna yang cocok.</td>
                                    </tr>
                                ) : (
                                    users.map((user) => (
                                        <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="p-3.5">
                                                <span className="block text-[10px] text-gray-400 font-mono font-bold mb-0.5">ID-{user.id}</span>
                                                <span className="text-gray-800 font-bold text-sm block">{user.nama_lengkap}</span>
                                                <span className="text-[11px] text-gray-400 font-normal">@{user.username}</span>
                                            </td>
                                            <td className="p-3.5 space-y-0.5">
                                                <span className="block">📞 {user.no_hp || '-'}</span>
                                                <span className="block text-gray-400 font-normal">{user.email || '-'}</span>
                                            </td>
                                            <td className="p-3.5 max-w-[180px] truncate text-gray-400 font-normal" title={user.alamat}>
                                                {user.alamat || '-'}
                                            </td>
                                            <td className="p-3.5">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wide uppercase ${
                                                    user.role === 'admin' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'
                                                }`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="p-3.5 text-center">
                                                <button 
                                                    onClick={() => handleEdit(user)} 
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-bold text-xs" 
                                                    title="Edit Profil"
                                                >
                                                    ✏️ Edit
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* C. NAVIGATION PAGINATION */}
                    <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-sm sm:px-6">
                        {/* Navigasi Mobile */}
                        <div className="flex flex-1 sm:hidden justify-between items-center w-full">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 text-xs font-bold rounded-lg border border-gray-200 bg-white text-gray-600 disabled:opacity-50"
                            >
                                ◀ Prev
                            </button>
                            <span className="text-xs font-bold text-gray-700">Hal {currentPage} / {lastPage}</span>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, lastPage))}
                                disabled={currentPage === lastPage}
                                className="px-3 py-1.5 text-xs font-bold rounded-lg border border-gray-200 bg-white text-gray-600 disabled:opacity-50"
                            >
                                Next ▶
                            </button>
                        </div>

                        {/* Navigasi Desktop */}
                        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                            <div>
                                <p className="text-xs text-gray-500 font-semibold">
                                    Menampilkan <span className="font-bold text-gray-800">{users.length}</span> baris dari <span className="font-bold text-gray-800">{totalEntries}</span> total data
                                </p>
                            </div>
                            <div>
                                <nav className="isolate inline-flex items-center space-x-1" aria-label="Pagination">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="inline-flex items-center px-2 py-1.5 text-xs font-bold rounded-lg border border-gray-200 bg-white text-gray-500 hover:border-[#053E2E] hover:text-[#053E2E] disabled:opacity-40 disabled:hover:text-gray-500 disabled:hover:border-gray-200 transition-all"
                                    >
                                        ◀
                                    </button>
                                    
                                    {renderPageNumbers()}
                                    
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, lastPage))}
                                        disabled={currentPage === lastPage}
                                        className="inline-flex items-center px-2 py-1.5 text-xs font-bold rounded-lg border border-gray-200 bg-white text-gray-500 hover:border-[#053E2E] hover:text-[#053E2E] disabled:opacity-40 disabled:hover:text-gray-500 disabled:hover:border-gray-200 transition-all"
                                    >
                                        ▶
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}