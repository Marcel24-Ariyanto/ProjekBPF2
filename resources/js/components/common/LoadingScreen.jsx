export default function LoadingScreen() {



    return (

        <div className="

            min-h-screen

            flex

            items-center

            justify-center

            bg-[#07694C]

        ">



            <div className="text-center">



                {/* SPINNER */}

                <div className="

                    w-14

                    h-14

                    border-4

                    border-yellow-300

                    border-t-transparent

                    rounded-full

                    animate-spin

                    mx-auto

                "></div>



                {/* TEXT */}

                <p className="

                    text-yellow-300

                    mt-5

                    text-lg

                    font-semibold

                    tracking-wide

                ">

                    Loading...

                </p>



            </div>



        </div>

    );

}