import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const Hero = () => {
    const textRef = useRef(null);
    const imageRef = useRef(null);

    useEffect(() => {
        // 1. Text Reveal Animation
        if (textRef.current) {
            const chars = textRef.current.innerText.split('');
            textRef.current.innerHTML = '';
            chars.forEach(char => {
                const span = document.createElement('span');
                span.innerText = char;
                // Handle spaces properly so they don't collapse
                if (char === ' ') {
                    span.innerHTML = '&nbsp;';
                }
                span.style.display = 'inline-block';
                textRef.current.appendChild(span);
            });

            gsap.from(textRef.current.children, {
                y: 50,
                opacity: 0,
                stagger: 0.1,
                duration: 1,
                ease: "power3.out",
                delay: 0.2
            });
        }

        // 2. Hero Image Zoom-out Animation
        if (imageRef.current) {
            gsap.fromTo(imageRef.current,
                { scale: 1.2 },
                { scale: 1.0, duration: 1.5, ease: "expo.out" }
            );
        }
    }, []);

    return (
        <section className="relative w-full h-screen min-h-[600px] flex items-center justify-center overflow-hidden bg-dgt-light pt-20">
            {/* Background Image Container */}
            <div className="absolute inset-0 z-0 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-dgt-dark/80 via-dgt-dark/30 to-transparent z-10 mix-blend-multiply"></div>
                <img
                    ref={imageRef}
                    src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
                    alt="DGT Collection Hero"
                    className="w-full h-full object-cover object-center"
                />
            </div>

            {/* Content */}
            <div className="relative z-20 text-center px-4 max-w-5xl mx-auto flex flex-col items-center">
                <div className="inline-block px-4 py-1.5 mb-6 border border-dgt-orange/30 rounded-full bg-dgt-dark/40 backdrop-blur-sm">
                    <p className="text-dgt-orange text-sm font-semibold tracking-wider uppercase">Official Merchandise</p>
                </div>

                <h1
                    ref={textRef}
                    className="text-5xl md:text-7xl lg:text-8xl font-bold text-white tracking-tight uppercase mb-6 drop-shadow-lg"
                    style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0% 100%)' }}
                >
                    DGT Collection
                </h1>

                <p className="text-lg md:text-2xl text-gray-200 mb-10 max-w-2xl font-light">
                    พรีออเดอร์เสื้อช็อปสำนักวิชาศาสตร์และศิลป์ดิจิทัล (DGT) มทส. รุ่นใหม่ล่าสุด
                </p>

                {/* Countdown placeholder */}
                <div className="flex gap-4 mb-10">
                    {['Days', 'Hours', 'Mins', 'Secs'].map((unit, i) => (
                        <div key={unit} className="flex flex-col items-center bg-white/10 backdrop-blur-md rounded-xl p-4 min-w-[80px] border border-white/20">
                            <span className="text-3xl font-bold text-white">0{4 - i}</span>
                            <span className="text-xs text-dgt-orange font-medium uppercase mt-1">{unit}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Hero;
