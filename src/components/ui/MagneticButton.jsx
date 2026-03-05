import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const MagneticButton = ({ children, onClick, className = '' }) => {
    const buttonRef = useRef(null);

    useEffect(() => {
        const button = buttonRef.current;

        const handleMouseMove = (e) => {
            const { left, top, width, height } = button.getBoundingClientRect();
            const x = (e.clientX - left - width / 2) * 0.3; // max movement
            const y = (e.clientY - top - height / 2) * 0.3;

            // Limit movement to max 20px
            const clampedX = Math.max(-20, Math.min(20, x));
            const clampedY = Math.max(-20, Math.min(20, y));

            gsap.to(button, {
                x: clampedX,
                y: clampedY,
                duration: 0.3,
                ease: "power2.out"
            });
        };

        const handleMouseLeave = () => {
            gsap.to(button, {
                x: 0,
                y: 0,
                duration: 1,
                ease: "elastic.out(1, 0.3)" // spring-like bounce back
            });
        };

        if (button) {
            button.addEventListener('mousemove', handleMouseMove);
            button.addEventListener('mouseleave', handleMouseLeave);

            return () => {
                button.removeEventListener('mousemove', handleMouseMove);
                button.removeEventListener('mouseleave', handleMouseLeave);
            };
        }
    }, []);

    return (
        <button
            ref={buttonRef}
            onClick={onClick}
            className={`bg-dgt-orange text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-dgt-orange/30 hover:shadow-xl transition-shadow ${className}`}
        >
            {children}
        </button>
    );
};

export default MagneticButton;
