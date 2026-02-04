import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    const [eventAllocations, setEventAllocations] = useState(() => {
        const savedAllocations = localStorage.getItem('eventAllocations');
        return savedAllocations ? JSON.parse(savedAllocations) : [];
    });

    const [deliveryDates, setDeliveryDates] = useState(() => {
        const savedDates = localStorage.getItem('deliveryDates');
        return savedDates ? JSON.parse(savedDates) : {};
    });

    // Persist cart to localStorage
    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    // Persist allocations to localStorage
    useEffect(() => {
        localStorage.setItem('eventAllocations', JSON.stringify(eventAllocations));
    }, [eventAllocations]);

    // Persist delivery dates to localStorage
    useEffect(() => {
        localStorage.setItem('deliveryDates', JSON.stringify(deliveryDates));
    }, [deliveryDates]);

    const addToCart = (product, quantity = 1) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => item.id === product.id && item.occasion === product.occasion);

            if (existingItem) {
                return prevItems.map(item =>
                    item.id === product.id && item.occasion === product.occasion
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }

            return [...prevItems, { ...product, quantity }];
        });
    };

    const removeFromCart = (productId) => {
        setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
        // Also remove any allocations for this item
        setEventAllocations(prev => prev.filter(alloc => alloc.productId !== productId));
    };

    const updateQuantity = (productId, quantity) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }

        setCartItems(prevItems =>
            prevItems.map(item =>
                item.id === productId
                    ? { ...item, quantity }
                    : item
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
        setEventAllocations([]);
        setDeliveryDates({});
        localStorage.removeItem('cart');
        localStorage.removeItem('eventAllocations');
        localStorage.removeItem('deliveryDates');
    };

    const setAllocations = (allocations) => {
        setEventAllocations(allocations);
    };

    const updateDeliveryDate = (occasion, date) => {
        setDeliveryDates(prev => ({ ...prev, [occasion]: date }));
    };

    const getCartTotal = () => {
        return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const getCartCount = () => {
        return cartItems.reduce((count, item) => count + item.quantity, 0);
    };

    const value = {
        cartItems,
        eventAllocations,
        deliveryDates,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        setAllocations,
        updateDeliveryDate,
        getCartTotal,
        getCartCount,
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

export default CartContext;

