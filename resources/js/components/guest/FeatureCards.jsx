import {
    CalendarCheck,
    CreditCard,
    Building2,
    Clock3,
    CheckCircle2,
} from "lucide-react"

export default function FeatureCards() {

        const features = [
        {
            icon: <CalendarCheck size={24} />,
            title: "Reservasi Online",
            desc: "Pesan lapangan kapan saja tanpa harus datang ke lokasi.",
        },
        {
            icon: <Building2 size={24} />,
            title: "4 Lapangan Standar",
            desc: "Lapangan berkualitas yang nyaman untuk latihan maupun pertandingan.",
        },
        {
            icon: <Clock3 size={24} />,
            title: "Buka Setiap Hari",
            desc: "Jam operasional mulai pukul 08.00 hingga 23.00 WIB.",
        },
    ];

    return (
        <section
            id="about"
            className="bg-white py-24"
        >

            <div className="max-w-7xl mx-auto px-6">

                <div className="text-center max-w-3xl mx-auto">

                    <span className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold">

                        Mengapa Memilih Kami

                    </span>

                    <h2 className="mt-6 text-4xl font-black text-gray-900">

                        Reservasi Lebih Mudah
                        <br />
                        di GOR Garuda 99

                    </h2>

                    <p className="mt-6 text-gray-600 leading-8">

                        Kami menghadirkan sistem reservasi yang memudahkan pelanggan
                        melihat jadwal lapangan secara realtime, melakukan booking,
                        dan pembayaran dengan lebih praktis.

                    </p>

                </div>

                <div className="grid lg:grid-cols-2 gap-16 mt-20 items-center">

                    {/* IMAGE */}

                    <div>

                        <img
                            src="/assets/img/about.png"
                            alt=""
                            className="rounded-3xl shadow-2xl"
                        />

                    </div>

                    {/* CONTENT */}

                    <div className="space-y-8">

                        {features.map((item, index) => (

                            <div
                                key={index}
                                className="flex gap-5 group"
                            >

                                <div className="w-16 h-16 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center group-hover:bg-green-700 group-hover:text-white transition">

                                    {item.icon}

                                </div>

                                <div>

                                    <h3 className="text-xl font-bold text-gray-900">

                                        {item.title}

                                    </h3>

                                    <p className="mt-2 text-gray-600 leading-7">

                                        {item.desc}

                                    </p>

                                </div>

                            </div>

                        ))}

                        <div className="bg-green-50 rounded-3xl p-6 border border-green-100 mt-10">

                            <div className="flex gap-4">

                                <CheckCircle2 className="text-green-600"/>

                                <p className="text-gray-700 leading-7">

                                    Seluruh informasi jadwal diperbarui secara realtime,
                                    sehingga pelanggan dapat mengetahui ketersediaan
                                    lapangan sebelum melakukan reservasi.

                                </p>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </section>
    );
}