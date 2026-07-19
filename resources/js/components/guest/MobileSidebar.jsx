import { X } from "lucide-react";

export default function MobileSidebar({ open, setOpen }) {

    // Menyinkronkan daftar menu berupa objek agar sama persis dengan Navbar utama
    const menu = [
        {
            name: "Beranda",
            href: "#hero",
        },
        {
            name: "Reservasi",
            href: "#jadwal",
        },
        {
            name: "Jadwal",
            href: "#jadwal",
        },
        {
            name: "Kontak & Lokasi",
            href: "#kontak",
        },
    ];

    return (
        <>
            {/* 1. AREA LUAR / OVERLAY GELAP */}
            <div
                className={`fixed inset-0 bg-black/40 z-40 transition-all duration-300 ${
                    open
                        ? "opacity-100 pointer-events-auto"
                        : "opacity-0 pointer-events-none"
                }`}
                onClick={() => setOpen(false)}
            />

            {/* 2. KOTAK MENU UTAMA (SIDEBAR) */}
            <div
                className={`fixed top-0 right-0 h-screen w-80 bg-green-900 z-50 shadow-2xl transition-transform duration-300 ease-in-out ${
                    open
                        ? "translate-x-0"
                        : "translate-x-full"
                }`}
            >
                {/* Header Sidebar: Sinkron dengan Identitas Logo Navbar */}
                <div className="flex justify-between items-center p-6 border-b border-green-800">
                    <div className="flex items-center gap-3">
                        <img
                            src="/assets/logo/garuda.png"
                            alt="logo"
                            className="w-12 transition duration-300"
                        />
                        <div>
                            <h1 className="text-white font-bold text-base leading-tight">
                                GOR GARUDA 99
                            </h1>
                            <p className="text-green-200 text-xs mt-0.5">
                                Booking Badminton
                            </p>
                        </div>
                    </div>
                    
                    {/* Tombol Close */}
                    <button 
                        onClick={() => setOpen(false)}
                        className="p-1 rounded-full text-white hover:text-yellow-400 hover:bg-white/10 transition duration-300"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* List Menu Navigasi Mobile */}
                <div className="flex flex-col mt-6">
                    {menu.map((item) => (
                        <a
                            key={item.name}
                            href={item.href}
                            className="px-6 py-4 text-white hover:bg-green-950 hover:text-yellow-400 transition-all duration-300 font-semibold border-b border-green-800/30 flex justify-between items-center group"
                            onClick={() => setOpen(false)}
                        >
                            {item.name}
                            {/* Garis aksen kuning kecil saat di-hover */}
                            <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                        </a>
                    ))}

                    {/* Tombol Masuk Mobile: Dibuat Identik dengan Tombol Masuk Desktop */}
                    <div className="px-6 mt-10">
                        <button
                            className="
                            w-full
                            bg-yellow-400
                            hover:bg-yellow-300
                            py-3.5
                            rounded-full
                            font-bold
                            text-green-900
                            transition
                            duration-300
                            hover:scale-105
                            shadow-lg
                            "
                        >
                            <a href="./login">Masuk</a>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}