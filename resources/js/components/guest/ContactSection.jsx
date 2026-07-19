import {
    MapPin,
    Phone,
    Mail,
    Clock3,
    MessageCircle,
} from "lucide-react";

export default function ContactSection() {
    return (
        <section
            id="kontak"
            className="bg-white py-24"
        >
            <div className="max-w-7xl mx-auto px-6">

                {/* Heading */}

                <div className="text-center max-w-3xl mx-auto">

                    <span className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold">

                        Hubungi Kami

                    </span>

                    <h2 className="mt-6 text-4xl font-black text-gray-900">

                        Lokasi & Kontak

                    </h2>

                    <p className="mt-5 text-gray-600 leading-8">

                        Jika memiliki pertanyaan mengenai jadwal maupun reservasi,
                        silakan hubungi kami melalui WhatsApp atau datang langsung
                        ke lokasi GOR Garuda 99.

                    </p>

                </div>

                {/* Content */}

                <div className="grid lg:grid-cols-2 gap-10 mt-16">

                    {/* MAP */}

                    <div className="overflow-hidden rounded-3xl shadow-xl border">

                        <iframe
                            title="GOR Garuda 99"
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.6980236724626!2d102.15597509999999!3d1.3578061!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31d159a80f28a451%3A0xf2ad8a245b9080ae!2sGor%20Garuda%2099!5e0!3m2!1sen!2ssg!4v1783004253711!5m2!1sen!2ssg"
                            width="100%"
                            height="100%"
                            className="min-h-[500px]"
                            loading="lazy"
                        ></iframe>

                    </div>

                    {/* RIGHT */}

                    <div className="bg-green-900 rounded-3xl p-10 text-white">

                        <h3 className="text-3xl font-bold">

                            GOR Garuda 99

                        </h3>

                        <p className="mt-3 text-green-200">

                            Siap melayani reservasi lapangan badminton setiap hari.

                        </p>

                        <div className="space-y-6 mt-10">

                            <InfoCard
                                icon={<Phone />}
                                title="WhatsApp"
                                value="0812 3456 7890"
                            />

                            <InfoCard
                                icon={<Mail />}
                                title="Email"
                                value="gorgaruda99@gmail.com"
                            />

                            <InfoCard
                                icon={<MapPin />}
                                title="Alamat"
                                value="Jl Jend. Sudirman, Sungai Pakning, Riau"
                            />

                            <InfoCard
                                icon={<Clock3 />}
                                title="Jam Operasional"
                                value="08.00 - 23.00 WIB"
                            />

                        </div>

                        <a
                            href="https://wa.me/6281234567890"
                            target="_blank"
                            rel="noreferrer"
                            className="mt-10 flex justify-center items-center gap-3 bg-yellow-400 hover:bg-yellow-300 text-green-900 font-bold py-4 rounded-2xl transition"
                        >

                            <MessageCircle />

                            Chat via WhatsApp

                        </a>

                    </div>

                </div>

            </div>
        </section>
    );
}

function InfoCard({ icon, title, value }) {
    return (
        <div className="flex items-center gap-5 bg-white/10 backdrop-blur rounded-2xl p-5">

            <div className="w-14 h-14 rounded-2xl bg-yellow-400 text-green-900 flex items-center justify-center">

                {icon}

            </div>

            <div>

                <p className="text-green-200 text-sm">

                    {title}

                </p>

                <h4 className="font-semibold text-lg">

                    {value}

                </h4>

            </div>

        </div>
    );
}