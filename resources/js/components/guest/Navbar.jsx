import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {

    const [isOpen, setIsOpen] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();

    /* ========================= */
    /* SCROLL FUNCTION */
    /* ========================= */

    const scrollToSection = (id) => {

        /* JIKA BUKAN DI HOME */
        if (location.pathname !== "/") {

            navigate("/");

            setTimeout(() => {

                const section = document.getElementById(id);

                if (section) {

                    section.scrollIntoView({
                        behavior: "smooth"
                    });

                }

            }, 200);

        }

        /* JIKA SUDAH DI HOME */
        else {

            const section = document.getElementById(id);

            if (section) {

                section.scrollIntoView({
                    behavior: "smooth"
                });

            }

        }

        setIsOpen(false);
    };

    return (
        <>

            {/* ========================= */}
            {/* NAVBAR */}
            {/* ========================= */}

            <nav
                className="
                    fixed
                    top-0
                    left-0
                    w-full
                    h-20
                    bg-[#00805A]/90
                    flex
                    items-center
                    justify-between
                    pl-6
                    md:pl-12
                    rounded-b-[30px]
                    z-50
                    shadow-lg
                    backdrop-blur-md
                "
            >

                {/* ========================= */}
                {/* LOGO */}
                {/* ========================= */}

                <div className="flex items-center">

                    <img
                        src="/assets/logo/garuda.png"
                        alt="Logo Garuda"
                        className="
                            h-12
                            md:h-14
                            object-contain
                        "
                    />

                </div>

                {/* ========================= */}
                {/* DESKTOP MENU */}
                {/* ========================= */}

                <div
                    className="
                        hidden
                        md:flex
                        items-center
                        h-full
                    "
                >

                    {/* MENU */}
                    <div
                        className="
                            flex
                            items-center
                            gap-10
                            text-white
                            px-10
                            font-medium
                        "
                    >

                        <button
                            onClick={() => scrollToSection("beranda")}
                            className="
                                hover:text-yellow-300
                                transition
                            "
                        >
                            BERANDA
                        </button>

                        <button
                            onClick={() => scrollToSection("reservasi")}
                            className="
                                hover:text-yellow-300
                                transition
                            "
                        >
                            RESERVASI
                        </button>

                        <button
                            onClick={() => scrollToSection("jadwal")}
                            className="
                                hover:text-yellow-300
                                transition
                            "
                        >
                            JADWAL
                        </button>

                        <button
                            onClick={() => scrollToSection("kontak")}
                            className="
                                hover:text-yellow-300
                                transition
                            "
                        >
                            KONTAK
                        </button>

                    </div>

                    {/* LOGIN BUTTON */}
                    <Link
                        to="/login"
                        className="
                            bg-[#06543D]
                            h-full
                            px-14
                            flex
                            items-center
                            justify-center
                            text-yellow-300
                            font-semibold
                            rounded-bl-[30px]
                            rounded-br-[30px]
                            hover:bg-[#054332]
                            transition
                        "
                    >
                        MASUK
                    </Link>

                </div>

                {/* ========================= */}
                {/* MOBILE BUTTON */}
                {/* ========================= */}

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="
                        md:hidden
                        text-white
                        pr-6
                    "
                >

                    {
                        isOpen
                            ? <X size={32} />
                            : <Menu size={32} />
                    }

                </button>

            </nav>

            {/* ========================= */}
            {/* MOBILE SIDEBAR */}
            {/* ========================= */}

            <div
                className={`
                    fixed
                    top-0
                    right-0
                    w-[260px]
                    h-screen
                    bg-[#06543D]
                    z-[999]
                    transform
                    transition-transform
                    duration-300
                    md:hidden
                    ${isOpen ? "translate-x-0" : "translate-x-full"}
                `}
            >

                {/* CLOSE BUTTON */}
                <div className="flex justify-end p-6">

                    <button
                        onClick={() => setIsOpen(false)}
                        className="text-white"
                    >
                        <X size={32} />
                    </button>

                </div>

                {/* MOBILE MENU */}
                <div
                    className="
                        flex
                        flex-col
                        gap-8
                        px-8
                        mt-10
                        text-white
                        text-lg
                        font-medium
                    "
                >

                    <button
                        onClick={() => scrollToSection("beranda")}
                        className="
                            hover:text-yellow-300
                            transition
                            text-left
                        "
                    >
                        BERANDA
                    </button>

                    <button
                        onClick={() => scrollToSection("reservasi")}
                        className="
                            hover:text-yellow-300
                            transition
                            text-left
                        "
                    >
                        RESERVASI
                    </button>

                    <button
                        onClick={() => scrollToSection("jadwal")}
                        className="
                            hover:text-yellow-300
                            transition
                            text-left
                        "
                    >
                        JADWAL
                    </button>

                    <button
                        onClick={() => scrollToSection("kontak")}
                        className="
                            hover:text-yellow-300
                            transition
                            text-left
                        "
                    >
                        KONTAK
                    </button>

                    {/* LOGIN BUTTON MOBILE */}
                    <Link
                        to="/login"
                        onClick={() => setIsOpen(false)}
                        className="
                            bg-[#00805A]
                            py-4
                            rounded-2xl
                            text-center
                            text-yellow-300
                            font-semibold
                            mt-6
                        "
                    >
                        MASUK
                    </Link>

                </div>

            </div>

            {/* ========================= */}
            {/* OVERLAY */}
            {/* ========================= */}

            {
                isOpen &&
                <div
                    onClick={() => setIsOpen(false)}
                    className="
                        fixed
                        inset-0
                        bg-black/50
                        z-[998]
                        md:hidden
                    "
                ></div>
            }

        </>
    );
}