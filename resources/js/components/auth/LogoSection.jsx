export default function LogoSection() {

    return (
        <>
            {/* LOGO */}
<div
    className="
        mb-4
        flex
        items-center
        justify-center
    "
>

    <img
        src="/assets/logo/garuda.png"
        alt="Logo Garuda"
        className="
            w-[120px]
            h-[120px]
            object-contain
        "
    />

</div>

            {/* TITLE */}
            <h1
                className="
                    text-[#FFD56A]
                    font-bold
                    text-3xl
                    md:text-5xl
                    mb-10
                    tracking-wide
                "
            >
                USER LOGIN
            </h1>
        </>
    );
}