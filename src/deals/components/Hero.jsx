import {
    ArrowRight,
    Play,
    Zap,
    ShieldCheck,
    Globe
} from "lucide-react";

import React from "react";


function Hero() {
    return (
        <section
            id="home"
            className="
                relative
                min-h-screen
                overflow-hidden
                bg-black
                pt-32
            "
        >
            <div
                className="
                    relative
                    mx-auto
                    grid
                    max-w-7xl
                    items-center
                    gap-16
                    px-5
                    py-20
                    lg:grid-cols-2
                "
            >
                {/* Text */}
                <div>
                    <div
                        className="
                            mb-6
                            inline-flex
                            items-center
                            gap-2
                            rounded-full
                            border
                            border-[#84cc16]/25
                            bg-[#84cc16]/10
                            px-4
                            py-2
                            text-sm
                            text-[#84cc16]
                        "
                    >
                        <Zap size={15} fill="currentColor" />
                        Your personal deal hunter
                    </div>

                    <h1
                        className="
                            max-w-4xl
                            text-5xl
                            font-black
                            leading-[.95]
                            tracking-tight
                            text-white
                            sm:text-7xl
                            lg:text-8xl
                        "
                    >
                        FIND THE DEAL.
                        <span className="block text-[#84cc16]">
                            NOT THE NOISE.
                        </span>
                    </h1>

                    <p
                        className="
                            mt-8
                            max-w-xl
                            text-lg
                            leading-8
                            text-gray-400
                        "
                    >
                        Discover discounted products
                        from multiple online stores,
                        compare prices and jump directly
                        to the original seller.
                    </p>

                    <div
                        className="
                            mt-10
                            flex
                            flex-wrap
                            gap-4
                        "
                    >
                        <a
                            href="#deals"
                            className="
                                inline-flex
                                items-center
                                gap-2
                                rounded-xl
                                bg-[#84cc16]
                                px-6
                                py-4
                                font-black
                                text-black
                                transition
                                hover:-translate-y-1
                                hover:bg-[#65a30d]
                                hover:shadow-lg
                            "
                        >
                            Explore Deals
                            <ArrowRight size={18} />
                        </a>

                        <a
                            href="#how"
                            className="
                                inline-flex
                                items-center
                                gap-2
                                rounded-xl
                                border
                                border-white/15
                                bg-white/5
                                px-6
                                py-4
                                font-bold
                                text-white
                                backdrop-blur
                                transition
                                hover:border-white/30
                                hover:bg-white/10
                            "
                        >
                            <Play size={17} />
                            How It Works
                        </a>
                    </div>

                    <div
                        className="
                            mt-10
                            flex
                            flex-wrap
                            gap-5
                            text-sm
                            text-gray-500
                        "
                    >
                        <span className="flex gap-2">
                            <ShieldCheck
                                size={17}
                                className="text-[#84cc16]"
                            />
                            Verified links
                        </span>

                        <span className="flex gap-2">
                            <Globe
                                size={17}
                                className="text-gray-400"
                            />
                            Multiple stores
                        </span>
                    </div>
                </div>

                {/* Visual */}
                <div
                    className="
                        relative
                        hidden
                        min-h-[500px]
                        lg:block
                    "
                >
                    <div
                        className="
                            absolute
                            left-16
                            top-28
                            w-72
                            rotate-[-8deg]
                            overflow-hidden
                            rounded-3xl
                            border
                            border-white/10
                            bg-[#0a0a0a]
                            shadow-2xl
                            animate-float
                        "
                    >
                        <img
                            src="images/remote/unsplash_1505740420928-5e560c06d30e.webp"
                            alt="Featured headphones"
                            className="h-72 w-full object-cover"
                        />

                        <div className="p-5">
                            <p className="text-gray-400">
                                Wireless Headphones
                            </p>
                            <p className="mt-1 text-2xl font-black text-[#84cc16]">
                                ₹1,499
                            </p>
                        </div>
                    </div>

                    <div
                        className="
                            absolute
                            right-8
                            top-10
                            w-64
                            rotate-[8deg]
                            overflow-hidden
                            rounded-3xl
                            border
                            border-white/10
                            bg-[#0a0a0a]
                            shadow-2xl
                            animate-float
                        "
                        style={{
                            animationDelay: "1.2s"
                        }}
                    >
                        <img
                            src="images/remote/unsplash_1523275335684-37898b6baf30.webp"
                            alt="Smart watch"
                            className="
                                h-56
                                w-full
                                object-cover
                            "
                        />

                        <div className="p-4">
                            <p className="text-gray-400">
                                Smart Watch
                            </p>
                            <p className="text-xl font-black text-[#84cc16]">
                                ₹1,999
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

    );

}

export default Hero;