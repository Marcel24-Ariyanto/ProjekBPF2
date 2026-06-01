export default function ContactSection() {

    return (
        <section 
            id="kontak"
        className="
            bg-[#FFFFE5]
            px-6
            md:px-12
            pb-20
        ">

            <div className="
                max-w-6xl
                mx-auto
                grid
                grid-cols-1
                lg:grid-cols-2
                gap-10
            ">

                {/* MAP */}
                <div className="
                    bg-[#F4F4F4]
                    rounded-[35px]
                    p-6
                    shadow-lg
                ">

                    <h2 className="
                        text-3xl
                        font-bold
                        text-center
                        mb-6
                    ">
                        LOKASI GOR
                    </h2>

                    <div className="
                        w-full
                        h-[320px]
                        rounded-2xl
                        overflow-hidden
                    ">

                        <iframe
                            title="Lokasi GOR"
                            src="https://www.google.com/maps?q=-5.429522,105.261629&hl=id&z=18&output=embed"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            loading="lazy"
                        ></iframe>

                    </div>

                </div>

                {/* CONTACT */}
                <div className="
                    bg-[#F4F4F4]
                    rounded-[35px]
                    p-8
                    shadow-lg
                ">

                    <h2 className="
                        text-3xl
                        font-bold
                        text-center
                        mb-10
                    ">
                        CONTACT PERSON
                    </h2>

                    <div className="space-y-6">

                        <div className="
                            bg-white
                            p-5
                            rounded-2xl
                        ">
                            <p className="text-gray-500">
                                WhatsApp
                            </p>

                            <h3 className="
                                text-2xl
                                font-bold
                            ">
                                0812 3456 7890
                            </h3>
                        </div>

                        <div className="
                            bg-white
                            p-5
                            rounded-2xl
                        ">
                            <p className="text-gray-500">
                                Email
                            </p>

                            <h3 className="
                                text-xl
                                font-bold
                            ">
                                gorgaruda99@gmail.com
                            </h3>
                        </div>

                    </div>

                </div>

            </div>

        </section>
    );
}