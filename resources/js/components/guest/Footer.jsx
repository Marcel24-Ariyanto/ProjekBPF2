export default function Footer() {

    return (
        <footer className="
            bg-[#00805A]
            text-white
        ">

            <div className="
                max-w-7xl
                mx-auto
                px-6
                md:px-12
                py-14
                grid
                grid-cols-1
                md:grid-cols-3
                gap-12
            ">

                <div>

                    <h1 className="
                        text-4xl
                        font-bold
                        text-yellow-300
                    ">
                        GOR GARUDA 99
                    </h1>

                    <p className="
                        mt-5
                        text-white/80
                    ">
                        Sistem reservasi lapangan badminton
                        modern berbasis website.
                    </p>

                </div>

                <div>

                    <h2 className="
                        text-2xl
                        font-semibold
                        mb-5
                    ">
                        Navigasi
                    </h2>

                    <div className="
                        flex
                        flex-col
                        gap-4
                    ">

                        <a href="#home">Beranda</a>
                        <a href="#reservasi">Reservasi</a>
                        <a href="#jadwal">Jadwal</a>

                    </div>

                </div>

                <div>

                    <h2 className="
                        text-2xl
                        font-semibold
                        mb-5
                    ">
                        Kontak
                    </h2>

                    <div className="
                        flex
                        flex-col
                        gap-4
                    ">

                        <p>0812-3456-7890</p>
                        <p>gorgaruda99@gmail.com</p>
                        <p>Sungai Pakning</p>

                    </div>

                </div>

            </div>

            <div className="
                border-t
                border-white/20
                py-5
                text-center
                text-white/70
                text-sm
            ">
                © 2026 GOR GARUDA 99 — All Rights Reserved
            </div>

        </footer>
    );
}