import { create } from 'zustand'

export const useCartStore = create((set) => ({
    cart: [],
    addToCart: (product, size, quantity = 1) => set((state) => {
        const existingItemIndex = state.cart.findIndex(
            item => item.product.id === product.id && item.size === size
        );

        if (existingItemIndex >= 0) {
            // Update quantity if item with same size exists
            const newCart = [...state.cart];
            newCart[existingItemIndex].quantity += quantity;
            return { cart: newCart };
        }

        // Add new item
        return { cart: [...state.cart, { product, size, quantity }] };
    }),
    removeFromCart: (index) => set((state) => {
        const newCart = [...state.cart];
        newCart.splice(index, 1);
        return { cart: newCart };
    }),
    clearCart: () => set({ cart: [] }),
}));
