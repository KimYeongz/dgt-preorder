import { Link } from 'react-router-dom';
import { useCartStore } from '../../store/useCartStore';

const Navbar = () => {
    const cart = useCartStore((state) => state.cart);
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

    return (
        <nav className="fixed w-full z-50 top-0 transition-all duration-300 bg-white/80 backdrop-blur-md border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    <Link to="/" className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-dgt-blue tracking-tighter">DGT<span className="text-dgt-orange">.</span></span>
                        <span className="text-sm font-medium text-gray-500 hidden sm:block border-l border-gray-300 pl-2 ml-2">Apparel Pre-Order</span>
                    </Link>

                    <div className="flex items-center gap-6">
                        <Link to="/checkout" className="text-sm font-medium text-dgt-blue hover:text-dgt-orange transition-colors flex items-center gap-2">
                            <span className="relative">
                                Cart
                                {cartCount > 0 && (
                                    <span className="absolute -top-3 -right-4 bg-dgt-orange text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                        {cartCount}
                                    </span>
                                )}
                            </span>
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
