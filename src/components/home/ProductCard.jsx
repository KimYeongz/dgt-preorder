import { useState } from 'react';
import { useCartStore } from '../../store/useCartStore';
import MagneticButton from '../ui/MagneticButton';

// Mock product
const dgtShirt = {
    id: 'e7b30fb0-99c5-4ad9-bf0c-8e016ac020a6',
    name: 'เสื้อช็อป DGT (Official)',
    price: 450,
    colors: ['Navy Blue'],
    sizes: ['S', 'M', 'L', 'XL', '2XL']
};

const ProductCard = () => {
    const [selectedSize, setSelectedSize] = useState('M');
    const addToCart = useCartStore((state) => state.addToCart);

    const handlePreOrder = () => {
        addToCart(dgtShirt, selectedSize, 1);
        alert(`Added ${dgtShirt.name} (Size: ${selectedSize}) to cart!`);
    };

    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col md:flex-row">
            {/* Product Image Area */}
            <div className="md:w-1/2 p-8 bg-gradient-to-br from-dgt-light to-gray-200 flex items-center justify-center min-h-[400px]">
                <div className="relative w-full max-w-sm aspect-square bg-dgt-blue/10 rounded-2xl flex items-center justify-center border-4 border-white shadow-inner">
                    {/* Mock Shirt Graphic */}
                    <div className="text-dgt-blue text-center">
                        <span className="text-6xl font-black opacity-20 block mb-4">DGT</span>
                        <span className="text-xl font-medium block">Front View</span>
                    </div>
                </div>
            </div>

            {/* Product Details Area */}
            <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
                <h3 className="text-3xl font-bold text-dgt-blue mb-2">{dgtShirt.name}</h3>
                <p className="text-3xl font-light text-gray-400 mb-8">฿{dgtShirt.price}</p>

                <div className="mb-8">
                    <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Color</p>
                    <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-full bg-dgt-blue border-2 border-white ring-2 ring-dgt-blue flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                        <span className="self-center ml-2 text-sm font-medium text-gray-700">Navy Blue</span>
                    </div>
                </div>

                <div className="mb-10">
                    <div className="flex justify-between items-end mb-3">
                        <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Select Size</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {dgtShirt.sizes.map(size => (
                            <button
                                key={size}
                                onClick={() => setSelectedSize(size)}
                                className={`w-14 h-14 rounded-xl font-semibold text-lg transition-all ${selectedSize === size
                                    ? 'bg-dgt-blue text-white shadow-md'
                                    : 'bg-white text-gray-600 border-2 border-gray-200 hover:border-dgt-blue/50 hover:bg-dgt-light'
                                    }`}
                            >
                                {size}
                            </button>
                        ))}
                    </div>
                </div>

                <MagneticButton onClick={handlePreOrder} className="w-full text-lg">
                    Pre-Order Now
                </MagneticButton>
            </div>
        </div>
    );
};

export default ProductCard;
