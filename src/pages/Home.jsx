import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Hero from '../components/home/Hero';
import SizeChart from '../components/home/SizeChart';
import ProductCard from '../components/home/ProductCard';

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
    const parallaxTextRef = useRef(null);

    useEffect(() => {
        // Scroll Parallax for DGT watermark text
        if (parallaxTextRef.current) {
            gsap.to(parallaxTextRef.current, {
                y: -150,
                ease: "none",
                scrollTrigger: {
                    trigger: parallaxTextRef.current,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 1,
                }
            });
        }
    }, []);

    return (
        <div className="w-full">
            <Hero />

            <section className="relative py-24 md:py-32 bg-dgt-light overflow-hidden">
                {/* Parallax Background Text */}
                <div
                    ref={parallaxTextRef}
                    className="absolute top-1/4 left-0 w-full text-center pointer-events-none opacity-[0.03] select-none z-0"
                >
                    <h2 className="text-[25vw] font-black text-dgt-blue leading-none tracking-tighter">DGT</h2>
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold text-dgt-dark tracking-tight mb-4">Official Merchandise</h2>
                        <p className="max-w-2xl mx-auto text-lg text-gray-500">
                            จองเสื้อช็อป DGT วันนี้ผ่านระบบพรีออเดอร์ เลื่อนเพื่อดูรายละเอียดและตารางไซส์
                        </p>
                    </div>

                    <div className="flex flex-col gap-16">
                        <ProductCard />
                        <SizeChart />
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
