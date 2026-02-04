// Cart.jsx - Shopping cart page
// Written by: Junior Developer
// This page shows all items in the customer's cart

import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Calendar } from 'lucide-react';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

// Occasions configuration
// This object stores info about each occasion type
const OCCASIONS = {
    'marriage': { name: 'Marriage', emoji: '💒', color: 'from-rose-500 to-pink-500' },
    'haldi': { name: 'Haldi', emoji: '🌼', color: 'from-yellow-400 to-amber-500' },
    'engagement': { name: 'Engagement', emoji: '💍', color: 'from-purple-500 to-pink-500' },
    'reception': { name: 'Reception', emoji: '🎉', color: 'from-indigo-500 to-purple-500' },
};

// Main Cart Component
function Cart() {
    // Get cart functions from context
    const { cartItems, removeFromCart, updateQuantity, getCartTotal, deliveryDates, updateDeliveryDate } = useCart();

    // Get navigate function
    const navigate = useNavigate();

    console.log('Cart page loaded');
    console.log('Cart items:', cartItems);
    console.log('Delivery dates:', deliveryDates);

    // Group cart items by occasion
    // This creates an object like: { marriage: [item1, item2], haldi: [item3] }
    function groupItemsByOccasion() {
        console.log('Grouping items by occasion');

        const groups = {};

        for (let i = 0; i < cartItems.length; i++) {
            const item = cartItems[i];
            const occasion = item.occasion || 'other';

            // Create array for this occasion if it doesn't exist
            if (!groups[occasion]) {
                groups[occasion] = [];
            }

            // Add item to the occasion group
            groups[occasion].push(item);
        }

        console.log('Grouped items:', groups);
        return groups;
    }

    // Get grouped items
    const groupedItems = groupItemsByOccasion();

    // Calculate total for an occasion
    function getOccasionTotal(occasionItems) {
        let total = 0;

        for (let i = 0; i < occasionItems.length; i++) {
            const item = occasionItems[i];
            total = total + (item.price * item.quantity);
        }

        return total;
    }

    // Handle delivery date change
    function handleDeliveryDateChange(occasion, date) {
        console.log('Delivery date changed for', occasion, ':', date);
        updateDeliveryDate(occasion, date);
    }

    // Get tomorrow's date as minimum date for delivery
    function getMinDate() {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateString = tomorrow.toISOString().split('T')[0];
        return dateString;
    }

    // Check if all occasions have delivery dates selected
    function allDatesSelected() {
        const occasions = Object.keys(groupedItems);

        for (let i = 0; i < occasions.length; i++) {
            const occasion = occasions[i];
            if (!deliveryDates[occasion]) {
                return false;
            }
        }

        return true;
    }

    // Handle checkout button click
    function handleCheckout() {
        console.log('Checkout button clicked');

        if (!allDatesSelected()) {
            toast.error('Please select delivery dates for all occasions before checkout');
            return;
        }

        navigate('/checkout');
    }

    // Handle remove item from cart
    function handleRemoveItem(itemId) {
        console.log('Removing item:', itemId);
        removeFromCart(itemId);
    }

    // Handle quantity decrease
    function handleDecreaseQuantity(item) {
        console.log('Decreasing quantity for:', item.id);
        updateQuantity(item.id, item.quantity - 1);
    }

    // Handle quantity increase
    function handleIncreaseQuantity(item) {
        console.log('Increasing quantity for:', item.id);
        updateQuantity(item.id, item.quantity + 1);
    }

    // Show empty cart message if no items
    if (cartItems.length === 0) {
        return (
            <>
                <Navbar />
                <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 flex items-center justify-center">
                    <div className="text-center">
                        <ShoppingBag size={80} className="mx-auto text-rose-300 mb-6" />
                        <h2 className="text-2xl font-bold text-rose-800 font-serif mb-4">
                            Your Cart is Empty
                        </h2>
                        <p className="text-rose-600 mb-8">
                            Browse our beautiful collection to get started!
                        </p>
                        <Link
                            to="/products"
                            className="inline-flex items-center bg-gradient-to-r from-rose-500 to-pink-500 text-white px-6 py-3 rounded-full font-semibold hover:from-rose-600 hover:to-pink-600 transition-all"
                        >
                            <ShoppingBag size={18} className="mr-2" />
                            Browse Products
                        </Link>
                    </div>
                </div>

                {/* Footer */}
                <Footer />
            </>
        );
    }

    // Main cart content
    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 py-8 px-4">
                <div className="max-w-4xl mx-auto">

                    {/* Page Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-rose-800 font-serif mb-2">
                            🛒 Shopping Cart
                        </h1>
                        <p className="text-rose-600">
                            {cartItems.length} item{cartItems.length > 1 ? 's' : ''} for {Object.keys(groupedItems).length} occasion{Object.keys(groupedItems).length > 1 ? 's' : ''}
                        </p>
                    </div>

                    {/* Loop through each occasion group */}
                    {Object.entries(groupedItems).map(function ([occasion, items]) {
                        // Get occasion info
                        let occasionInfo = OCCASIONS[occasion];
                        if (!occasionInfo) {
                            occasionInfo = { name: occasion, emoji: '🌸', color: 'from-gray-400 to-gray-500' };
                        }

                        const occasionTotal = getOccasionTotal(items);

                        return (
                            <div key={occasion} className="mb-8">

                                {/* Occasion Header */}
                                <div className={'bg-gradient-to-r ' + occasionInfo.color + ' rounded-t-2xl p-4 flex items-center justify-between'}>
                                    <div className="flex items-center space-x-3">
                                        <span className="text-3xl">{occasionInfo.emoji}</span>
                                        <div>
                                            <h2 className="text-xl font-bold text-white">{occasionInfo.name}</h2>
                                            <p className="text-white/80 text-sm">{items.length} item{items.length > 1 ? 's' : ''}</p>
                                        </div>
                                    </div>

                                    {/* Delivery Date Picker */}
                                    <div className="flex items-center space-x-2 bg-white/20 rounded-xl px-3 py-2">
                                        <Calendar size={18} className="text-white" />
                                        <input
                                            type="date"
                                            value={deliveryDates[occasion] || ''}
                                            onChange={function (e) { handleDeliveryDateChange(occasion, e.target.value); }}
                                            min={getMinDate()}
                                            className="bg-transparent text-white border-none outline-none text-sm font-medium placeholder-white/70"
                                            placeholder="Delivery Date"
                                        />
                                    </div>
                                </div>

                                {/* Items Table */}
                                <div className="bg-white/80 backdrop-blur-sm border border-rose-100 border-t-0 overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-rose-50/50">
                                                <tr>
                                                    <th className="text-left py-3 px-4 text-sm font-semibold text-rose-700">Product</th>
                                                    <th className="text-center py-3 px-4 text-sm font-semibold text-rose-700">Price</th>
                                                    <th className="text-center py-3 px-4 text-sm font-semibold text-rose-700">Qty</th>
                                                    <th className="text-center py-3 px-4 text-sm font-semibold text-rose-700">Total</th>
                                                    <th className="text-center py-3 px-4 text-sm font-semibold text-rose-700"></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {items.map(function (item) {
                                                    return (
                                                        <tr key={item.id} className="border-b border-rose-100 last:border-b-0">
                                                            {/* Product Name and Image */}
                                                            <td className="py-3 px-4">
                                                                <div className="flex items-center space-x-3">
                                                                    <img
                                                                        src={item.image}
                                                                        alt={item.name}
                                                                        className="w-12 h-12 rounded-lg object-cover"
                                                                        onError={function (e) {
                                                                            e.target.src = 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=100';
                                                                        }}
                                                                    />
                                                                    <span className="font-medium text-rose-800 text-sm">{item.name}</span>
                                                                </div>
                                                            </td>

                                                            {/* Price */}
                                                            <td className="text-center py-3 px-4 text-rose-700 text-sm">
                                                                ₹{item.price}
                                                            </td>

                                                            {/* Quantity Controls */}
                                                            <td className="py-3 px-4">
                                                                <div className="flex items-center justify-center space-x-2">
                                                                    <button
                                                                        onClick={function () { handleDecreaseQuantity(item); }}
                                                                        className="w-7 h-7 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center hover:bg-rose-200 transition-colors"
                                                                    >
                                                                        <Minus size={14} />
                                                                    </button>
                                                                    <span className="text-base font-semibold text-rose-800 w-6 text-center">
                                                                        {item.quantity}
                                                                    </span>
                                                                    <button
                                                                        onClick={function () { handleIncreaseQuantity(item); }}
                                                                        className="w-7 h-7 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center hover:bg-rose-200 transition-colors"
                                                                    >
                                                                        <Plus size={14} />
                                                                    </button>
                                                                </div>
                                                            </td>

                                                            {/* Item Total */}
                                                            <td className="text-center py-3 px-4 text-rose-700 font-bold text-sm">
                                                                ₹{item.price * item.quantity}
                                                            </td>

                                                            {/* Remove Button */}
                                                            <td className="text-center py-3 px-4">
                                                                <button
                                                                    onClick={function () { handleRemoveItem(item.id); }}
                                                                    className="text-red-500 hover:text-red-700 transition-colors p-1.5 rounded-full hover:bg-red-50"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Occasion Subtotal */}
                                <div className={'bg-gradient-to-r ' + occasionInfo.color + ' rounded-b-2xl p-4 flex items-center justify-between'}>
                                    <div className="flex items-center space-x-2 text-white/80">
                                        {deliveryDates[occasion] ? (
                                            <>
                                                <Calendar size={16} />
                                                <span className="text-sm">Delivery: {new Date(deliveryDates[occasion]).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                                            </>
                                        ) : (
                                            <span className="text-sm italic">Please select delivery date</span>
                                        )}
                                    </div>
                                    <div className="text-white font-bold text-lg">
                                        Subtotal: ₹{occasionTotal}
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {/* Grand Total Summary Box */}
                    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border-2 border-rose-200 p-6 mb-6">
                        <div className="space-y-3">
                            {/* Show each occasion subtotal */}
                            {Object.entries(groupedItems).map(function ([occasion, items]) {
                                let occasionInfo = OCCASIONS[occasion];
                                if (!occasionInfo) {
                                    occasionInfo = { name: occasion, emoji: '🌸' };
                                }

                                return (
                                    <div key={occasion} className="flex justify-between items-center text-rose-700">
                                        <span className="flex items-center space-x-2">
                                            <span>{occasionInfo.emoji}</span>
                                            <span>{occasionInfo.name}</span>
                                        </span>
                                        <span className="font-medium">₹{getOccasionTotal(items)}</span>
                                    </div>
                                );
                            })}

                            {/* Grand Total */}
                            <div className="border-t-2 border-rose-200 pt-3 mt-3">
                                <div className="flex justify-between items-center text-2xl font-bold text-rose-800">
                                    <span>Grand Total</span>
                                    <span>₹{getCartTotal()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        {/* Continue Shopping Button */}
                        <Link
                            to="/products"
                            className="flex-1 text-center bg-white text-rose-600 border-2 border-rose-400 py-3 rounded-xl font-semibold hover:bg-rose-50 transition-all"
                        >
                            Continue Shopping
                        </Link>

                        {/* Checkout Button */}
                        <button
                            onClick={handleCheckout}
                            className={'flex-1 py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transition-all shadow-lg ' +
                                (allDatesSelected()
                                    ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white hover:from-rose-600 hover:to-pink-600'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                )}
                        >
                            <span>Proceed to Checkout</span>
                            <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </>
    );
}

// Export the Cart component
export default Cart;
