import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function LoginForm() {
    const navigate = useNavigate();

    // State untuk menampung input form
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    
    // State untuk fitur intip password
    const [showPassword, setShowPassword] = useState(false);
    
    // State tambahan untuk efek loading saat klik login
    const [loading, setLoading] = useState(false);

    // Fungsi handle submit login ke API Laravel
    const handleLogin = async (e) => {
        e.preventDefault(); // Mencegah reload halaman
        
        if (!username || !password) {
            alert("Username dan Password wajib diisi!");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // 1. Simpan Token dan Data User ke LocalStorage
                localStorage.setItem('token', result.token);
                localStorage.setItem('user', JSON.stringify(result.user));

                alert(result.message);

                // 2. Tendang ke halaman dashboard/admin sesuai role
                if (result.user.role === 'admin') {
                    navigate('/admin/dashboard'); 
                } else if (result.user.role === 'pelanggan') {
                    navigate('/pelanggan/dashboard'); // ✅ Sekarang diarahkan ke dashboard pelanggan
                } else {
                    navigate('/'); // Pelanggan dialihkan ke landing page utama GOR
                }
            } else {
                // Menampilkan pesan error dari backend Laravel
                alert(result.message || "Login gagal, periksa akun Anda.");
            }
        } catch (error) {
            console.error("Error Sistem Login:", error);
            alert("Tidak dapat terhubung ke server. Pastikan backend Laravel menyala.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleLogin}
            className="
                relative
                bg-[#DAEBD4]
                w-full
                max-w-[430px]
                rounded-[30px]
                shadow-[0_15px_35px_rgba(0,0,0,0.15)]
                px-6
                md:px-10
                pt-20          {/* Ruang longgar atas untuk tombol kembali */}
                pb-10
            "
        >
            {/* TOMBOL KEMBALI PROFESIONAL (POJOK KIRI ATAS) */}
            <Link
                to="/"
                className="
                    absolute
                    top-6
                    left-6
                    md:left-8
                    flex
                    items-center
                    gap-2
                    text-[#0A7B59]
                    hover:text-[#05563E]
                    text-sm
                    font-bold
                    tracking-wide
                    transition
                    duration-200
                    group
                "
            >
                {/* Ikon Panah SVG Modern */}
                <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    strokeWidth={2.5} 
                    stroke="currentColor" 
                    className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
                
                {/* Teks Penjelas */}
                <span className="uppercase text-xs opacity-90 group-hover:opacity-100">
                    Kembali
                </span>
            </Link>

            {/* INPUT USERNAME */}
            <div className="mb-6">
                <div className="flex items-center border border-[#0A7B59]/40 focus-within:border-[#0A7B59] rounded-xl bg-white overflow-hidden h-[52px] transition duration-200 shadow-sm">
                    <div className="px-4 text-[#0A7B59] text-base opacity-70 select-none">👤</div>
                    <input
                        type="text"
                        placeholder="USERNAME"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full h-full outline-none bg-transparent text-gray-700 placeholder:text-gray-400 text-sm font-semibold tracking-wide pr-4"
                    />
                </div>
            </div>

            {/* INPUT PASSWORD + EYE TOGGLE */}
            <div className="mb-8">
                <div className="flex items-center border border-[#0A7B59]/40 focus-within:border-[#0A7B59] rounded-xl bg-white overflow-hidden h-[52px] transition duration-200 shadow-sm">
                    <div className="px-4 text-[#0A7B59] text-base opacity-70 select-none">🔑</div>
                    <input
                        type={showPassword ? "text" : "password"} // Berubah dinamis teks/password
                        placeholder="PASSWORD"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-full outline-none bg-transparent text-gray-700 placeholder:text-gray-400 text-sm font-semibold tracking-wide pr-2"
                    />
                    
                    {/* Tombol Interaktif Mata Terbuka / Tertutup */}
                    <button 
                        type="button" // Wajib type="button" agar tidak memicu submit form secara tidak sengaja
                        onClick={() => setShowPassword(!showPassword)}
                        className="px-4 h-full flex items-center justify-center text-[#0A7B59] opacity-60 hover:opacity-100 transition duration-150"
                    >
                        {showPassword ? (
                            /* Ikon Mata Terbuka (Melihat) */
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                            </svg>
                        ) : (
                            /* Ikon Mata Tertutup / Tercoret (Sembunyi) */
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* BUTTON SUBMIT LOGIN */}
            <div className="flex justify-center">
                <button
                    type="submit"
                    disabled={loading}
                    className="
                        bg-[#07694C]
                        hover:bg-[#05563E]
                        hover:shadow-[#07694C]/30
                        hover:shadow-lg
                        disabled:bg-gray-400
                        disabled:cursor-not-allowed
                        transition
                        duration-300
                        text-[#FFD56A]
                        font-bold
                        text-sm
                        tracking-widest
                        rounded-full
                        w-full
                        max-w-[180px]
                        h-[50px]
                        shadow-md
                    "
                >
                    {loading ? 'LOADING...' : 'LOGIN'}
                </button>
            </div>
        </form>
    );
}