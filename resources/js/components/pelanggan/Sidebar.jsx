import { BiHomeAlt, BiCalendarCheck, BiUser } from "react-icons/bi";
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export default function PelangganSidebar({ isOpen, onClose }) {
    const navigate = useNavigate();
    
    // State untuk menyimpan nama lengkap user pelanggan secara dinamis
    const [namaLengkap, setNamaLengkap] = useState('Pelanggan GOR');

    // Fungsi untuk membaca data user dari localStorage
    const loadUserData = () => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const userObj = JSON.parse(storedUser);
                if (userObj && userObj.nama_lengkap) {
                    setNamaLengkap(userObj.nama_lengkap);
                }
            } catch (error) {
                console.error("Gagal membaca data pelanggan dari localStorage", error);
            }
        }
    };

    // Sinkronisasi data user saat pertama kali dimuat
    useEffect(() => {
        loadUserData();
        window.addEventListener('local-storage-update', loadUserData);
        window.addEventListener('storage', loadUserData);

        return () => {
            window.removeEventListener('local-storage-update', loadUserData);
            window.removeEventListener('storage', loadUserData);
        };
    }, []);

    // Fungsi Log Keluar (Logout)
    const handleLogout = () => {
        if (window.confirm("Apakah Anda yakin ingin keluar dari akun Anda?")) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
        }
    };

    // 💡 MENU KHUSUS ROLE PELANGGAN (Menggunakan path /pelanggan/...)
    const menuItems = [
  { name: 'Dashboard', icon: <BiHomeAlt />, path: '/pelanggan/dashboard' },
  { name: 'Riwayat Reservasi', icon: <BiCalendarCheck />, path: '/pelanggan/riwayat-reservasi' },
  { name: 'Profil Saya', icon: <BiUser />, path: '/pelanggan/profil' },
];

    return (
        <>
            {/* Backdrop Overlay untuk Mobile */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-50 md:hidden transition-opacity"
                    onClick={onClose}
                />
            )}

            <aside className={`
                fixed top-0 bottom-0 left-0 z-50
                w-64 bg-[#053E2E] text-white flex flex-col justify-between
                transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
                transition-transform duration-300 ease-in-out h-screen overflow-hidden
            `}>
                {/* Bagian Atas: Logo & Profil Singkat Pelanggan */}
                <div className="p-6 border-b border-white/10 flex flex-col items-center flex-shrink-0">
                    <a href="/">
                        <img 
                        src="/assets/logo/garuda.png" 
                        alt="Logo" 
                        className="w-16 h-16 object-contain mb-2"
                        onError={(e) => { e.target.src = "https://via.placeholder.com/64" }}
                    />
                    </a>
                    <h2 className="text-[#FFD56A] font-bold text-lg tracking-wider">GOR GARUDA 99</h2>
                    
                    {/* Kartu Selamat Datang Pelanggan */}
                    <div className="mt-4 flex items-center gap-3 bg-white/5 p-3 rounded-xl w-full">
                        <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center text-xl overflow-hidden flex-shrink-0 shadow-inner">
                            🏸
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] text-emerald-300 font-medium tracking-wide uppercase">Pelanggan GOR</p>
                            <p className="text-sm font-bold text-white truncate" title={namaLengkap}>
                                {namaLengkap}
                            </p>
                        </div>
                    </div>

                    {/* Tombol Keluar Akun */}
                    <button 
                        onClick={handleLogout}
                        className="group mt-3 w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl font-medium text-sm 
                                   text-red-200 bg-red-900/20 hover:bg-red-600 hover:text-white
                                   transition-all duration-200 active:scale-[0.97] cursor-pointer shadow-sm"
                    >
                        <span className="text-base opacity-80 group-hover:opacity-100 transition-opacity">
                            🚪
                        </span>
                        <span>Keluar Akun</span>
                    </button>
                </div>

                {/* Bagian Tengah: Menu Navigasi Pelanggan */}
                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto no-scrollbar">
                    {menuItems.map((item, index) => (
                        <NavLink
                            key={index}
                            to={item.path}
                            onClick={onClose}
                            className={({ isActive }) => `
                                w-full flex items-center gap-4 px-4 py-3 rounded-xl font-medium text-sm transition-all
                                ${isActive 
                                    ? 'bg-[#07694C] text-[#FFD56A] shadow-md border-l-4 border-[#FFD56A]' 
                                    : 'text-gray-300 hover:bg-white/5 hover:text-white'}
                            `}
                        >
                            <span className="text-lg">{item.icon}</span>
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                {/* Bagian Bawah: Footer Sidebar */}
                <div className="p-4 flex-shrink-0 text-center text-[10px] text-emerald-400/60 font-medium">
                    © GOR Garuda 99 • Pelanggan
                </div>
            </aside>
        </>
    );
}