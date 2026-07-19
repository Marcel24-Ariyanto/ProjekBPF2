import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import MobileSidebar from "./MobileSidebar";

export default function Navbar() {
    const [scroll, setScroll] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScroll(window.scrollY > 30);
        };

        window.addEventListener("scroll", handleScroll);

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const menu = [
        {
            name: "Beranda",
            href: "#hero",
        },
        {
            name: "Reservasi",
            href: "#reservasi",
        },
        {
            name: "Jadwal",
            href: "#jadwal",
        },
        {
            name: "Kontak",
            href: "#kontak",
        },
    ];

    return (
        <>
            <header
                className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 
                ${
                    scroll
                        ? "bg-green-900/85 backdrop-blur-xl shadow-xl py-3"
                        : "bg-transparent py-5"
                } 
                ${
                    open 
                        ? "-translate-y-full opacity-0 pointer-events-none" 
                        : "translate-y-0 opacity-100"
                }`}
            >
                <div className="max-w-7xl mx-auto px-6">

                    <div className="flex items-center justify-between">

                        {/* Logo */}

                        <a
                            href="#hero"
                            className="flex items-center gap-3"
                        >
                            <img
                                src="/assets/logo/garuda.png"
                                alt="logo"
                                className="w-14 transition duration-300 hover:scale-110"
                            />

                            <div className="hidden md:block">

                                <h1 className="text-white font-bold text-lg">

                                    GOR GARUDA 99

                                </h1>

                                <p className="text-green-200 text-sm">

                                    Booking Badminton

                                </p>

                            </div>

                        </a>

                        {/* Desktop Menu */}

                        <nav className="hidden lg:flex items-center gap-10">

                            {menu.map((item) => (
                                <a
                                    key={item.name}
                                    href={item.href}
                                    className="relative text-white font-semibold group"
                                >
                                    {item.name}

                                    <span className="absolute left-0 -bottom-2 h-[2px] w-0 bg-yellow-400 transition-all duration-300 group-hover:w-full"></span>
                                </a>
                            ))}

                        </nav>

                        {/* Login */}

                        <div className="hidden lg:block">

                            <button
                                className="
                                bg-yellow-400
                                hover:bg-yellow-300
                                px-7
                                py-3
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

                        {/* Mobile */}

                        <button
                            onClick={() => setOpen(true)}
                            className="lg:hidden text-white"
                        >
                            <Menu size={32} />
                        </button>

                    </div>

                </div>

            </header>

            <MobileSidebar open={open} setOpen={setOpen} />
        </>
    );
}