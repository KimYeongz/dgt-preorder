import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SizeChart = () => {
    const containerRef = useRef(null);

    useEffect(() => {
        if (containerRef.current) {
            gsap.from(containerRef.current, {
                x: -100,
                opacity: 0,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: "top 80%", // Triggers when the top of the element hits 80% from top of viewport
                }
            });
        }
    }, []);

    return (
        <div ref={containerRef} className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 p-6 md:p-8 mt-12">
            <h3 className="text-2xl font-bold text-dgt-blue mb-6">Size Chart</h3>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-dgt-light text-dgt-blue text-sm border-b-2 border-dgt-blue/20">
                            <th className="py-4 px-4 font-semibold rounded-tl-lg">Size</th>
                            <th className="py-4 px-4 font-semibold">Chest (อก)</th>
                            <th className="py-4 px-4 font-semibold rounded-tr-lg">Length (ยาว)</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 divide-y divide-gray-100">
                        {[
                            { size: 'S', chest: '36"', length: '26"' },
                            { size: 'M', chest: '38"', length: '27"' },
                            { size: 'L', chest: '40"', length: '28"' },
                            { size: 'XL', chest: '42"', length: '29"' },
                            { size: '2XL', chest: '44"', length: '30"' },
                        ].map((row) => (
                            <tr key={row.size} className="hover:bg-dgt-light/50 transition-colors">
                                <td className="py-4 px-4 font-medium text-dgt-dark">{row.size}</td>
                                <td className="py-4 px-4">{row.chest}</td>
                                <td className="py-4 px-4">{row.length}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SizeChart;
