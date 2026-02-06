// Checkout.jsx - Checkout page with payment
// Written by: Junior Developer
// This page handles UPI payment and order completion

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Phone, FileText, ArrowLeft, CreditCard, Copy, MessageCircle, Check, Calendar } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

// Shop payment details - loaded from environment variables
// Update these in the .env file when shop details change
const SHOP_DETAILS = {
    upiId: import.meta.env.VITE_UPI_ID,
    upiNumber: import.meta.env.VITE_UPI_NUMBER,
    upiName: import.meta.env.VITE_UPI_NAME,
    whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER,
    whatsappMessage: import.meta.env.VITE_WHATSAPP_MESSAGE,
};

// Occasions configuration
const OCCASIONS = {
    'marriage': { name: 'Marriage', emoji: '💒', color: 'from-rose-500 to-pink-500' },
    'haldi': { name: 'Haldi', emoji: '🌼', color: 'from-yellow-400 to-amber-500' },
    'engagement': { name: 'Engagement', emoji: '💍', color: 'from-purple-500 to-pink-500' },
    'reception': { name: 'Reception', emoji: '🎉', color: 'from-indigo-500 to-purple-500' },
};

// Main Checkout Component
function Checkout() {
    // Get cart data from context
    const { cartItems, getCartTotal, clearCart, deliveryDates } = useCart();

    // Get user from auth context
    const { user } = useAuth();

    // Get navigate function
    const navigate = useNavigate();

    // State for loading
    const [loading, setLoading] = useState(false);

    // State to show if UPI was copied
    const [copiedUPI, setCopiedUPI] = useState(false);

    // State for form fields
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState(user?.phone || '');
    const [notes, setNotes] = useState('');
    const [transactionId, setTransactionId] = useState('');

    console.log('Checkout page loaded');
    console.log('Cart items:', cartItems.length);

    // Function to group cart items by occasion
    function groupItemsByOccasion() {
        console.log('Grouping cart items by occasion');

        const groups = {};

        for (let i = 0; i < cartItems.length; i++) {
            const item = cartItems[i];
            const occasion = item.occasion || 'other';

            if (!groups[occasion]) {
                groups[occasion] = [];
            }
            groups[occasion].push(item);
        }

        return groups;
    }

    // Get grouped items
    const groupedItems = groupItemsByOccasion();

    // Calculate advance amount (1/3 of total if > 5000, else 0)
    function getAdvanceAmount() {
        const total = getCartTotal();
        if (total > 5000) {
            return Math.round(total / 3);
        }
        return 0;
    }

    // Get advance amount
    const advanceAmount = getAdvanceAmount();

    // Function to calculate total for an occasion
    function getOccasionTotal(occasionItems) {
        let total = 0;

        for (let i = 0; i < occasionItems.length; i++) {
            const item = occasionItems[i];
            total = total + (item.price * item.quantity);
        }

        return total;
    }

    // Function to copy UPI ID to clipboard
    function copyUPI() {
        console.log('Copying UPI ID');
        navigator.clipboard.writeText(SHOP_DETAILS.upiId);
        setCopiedUPI(true);
        toast.success('UPI ID copied!');

        // Reset copied state after 2 seconds
        setTimeout(function () {
            setCopiedUPI(false);
        }, 2000);
    }

    // Function to open WhatsApp
    function openWhatsApp() {
        console.log('Opening WhatsApp');

        // Build order summary
        let orderSummary = '';
        const occasionKeys = Object.keys(groupedItems);

        for (let i = 0; i < occasionKeys.length; i++) {
            const occasion = occasionKeys[i];
            const items = groupedItems[occasion];

            let occasionInfo = OCCASIONS[occasion];
            if (!occasionInfo) {
                occasionInfo = { name: occasion };
            }

            // Build items list
            let itemsList = '';
            for (let j = 0; j < items.length; j++) {
                if (j > 0) {
                    itemsList = itemsList + ', ';
                }
                itemsList = itemsList + items[j].name + ' x' + items[j].quantity;
            }

            orderSummary = orderSummary + occasionInfo.name + ': ' + itemsList + '\n';
        }

        // Build message
        const message = SHOP_DETAILS.whatsappMessage +
            '\n\nOrder Details:\n' + orderSummary +
            '\nTotal: ₹' + getCartTotal() +
            '\nTransaction ID: ' + (transactionId || 'Not entered yet');

        const url = 'https://wa.me/91' + SHOP_DETAILS.whatsappNumber + '?text=' + encodeURIComponent(message);
        window.open(url, '_blank');
    }

    // Function to handle form submit
    async function handleSubmit(e) {
        e.preventDefault();
        console.log('Checkout form submitted');

        // Validation
        if (!address || !phone) {
            toast.error('Please fill in delivery address and phone number');
            return;
        }

        // Only require transaction ID if advance amount > 0
        if (advanceAmount > 0 && !transactionId) {
            toast.error('Please enter your payment transaction ID');
            return;
        }

        // Validate transaction ID is exactly 12 digits
        if (advanceAmount > 0 && transactionId.length !== 12) {
            toast.error('Transaction ID must be exactly 12 digits');
            return;
        }

        // Validate transaction ID contains only numbers
        if (advanceAmount > 0 && !/^\d{12}$/.test(transactionId)) {
            toast.error('Transaction ID must contain only numbers');
            return;
        }

        setLoading(true);

        try {
            console.log('Creating order...');

            // Build order items
            const orderItems = [];
            for (let i = 0; i < cartItems.length; i++) {
                const item = cartItems[i];
                orderItems.push({
                    productId: item.id,
                    productName: item.name,
                    quantity: item.quantity,
                    price: item.price,
                    occasion: item.occasion,
                    occasionName: item.occasionName,
                    deliveryDate: deliveryDates?.[item.occasion],
                });
            }

            // Build order data
            const orderData = {
                userId: user?.id,
                items: orderItems,
                deliveryAddress: address,
                phone: phone,
                notes: notes,
                transactionId: transactionId,
                total: getCartTotal(),
                status: 'PENDING',
                readyDates: {},
            };

            const response = await orderApi.createOrder(orderData);

            let orderId = 'WF' + Date.now();
            if (response.data && response.data.orderId) {
                orderId = response.data.orderId;
            }

            console.log('Order created successfully:', orderId);

            clearCart();
            navigate('/order-confirmation', {
                state: {
                    orderId: orderId,
                    total: getCartTotal(),
                    transactionId: transactionId
                }
            });
        } catch (error) {
            console.error('Order error:', error);

            // Show actual error to user instead of faking success
            const errorMessage = error.response?.data?.message || error.message || 'Failed to place order. Please try again.';
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    }

    // Redirect to cart if no items
    if (cartItems.length === 0) {
        navigate('/cart');
        return null;
    }

    // Render the page
    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 py-8 px-4">
                <div className="max-w-4xl mx-auto">

                    {/* Page Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-rose-800 font-serif mb-2">
                            💳 Payment & Checkout
                        </h1>
                        <p className="text-rose-600">
                            Pay via UPI and complete your order
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">

                        {/* Left Column - Payment Details */}
                        <div className="space-y-6">

                            {/* UPI Payment Box */}
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-lg border border-green-200 p-6">
                                <h2 className="text-xl font-bold text-green-800 font-serif mb-4 flex items-center">
                                    <CreditCard className="mr-2" size={20} />
                                    Pay via UPI
                                </h2>

                                <div className="bg-white rounded-xl p-4 border border-green-200 mb-4">
                                    <p className="text-sm text-green-600 mb-2">UPI ID:</p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-lg font-bold text-green-800 font-mono">
                                            {SHOP_DETAILS.upiId}
                                        </span>
                                        <button
                                            onClick={copyUPI}
                                            className={'flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ' +
                                                (copiedUPI
                                                    ? 'bg-green-500 text-white'
                                                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                                                )}
                                        >
                                            {copiedUPI ? <Check size={16} className="mr-1" /> : <Copy size={16} className="mr-1" />}
                                            {copiedUPI ? 'Copied!' : 'Copy'}
                                        </button>
                                    </div>
                                    <p className="text-sm text-green-600 mt-2">
                                        UPI Number: <span className="font-mono font-semibold">{SHOP_DETAILS.upiNumber}</span>
                                    </p>
                                    <p className="text-sm text-green-600 mt-1">
                                        Name: <span className="font-medium">{SHOP_DETAILS.upiName}</span>
                                    </p>
                                </div>

                                {/* Payment Instructions */}
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                                    <p className="font-semibold mb-1">💡 Payment Instructions:</p>
                                    {advanceAmount > 0 ? (
                                        <ol className="list-decimal list-inside space-y-1 text-amber-700">
                                            <li>Copy the UPI ID above</li>
                                            <li>Open your UPI app (GPay, PhonePe, Paytm)</li>
                                            <li>Pay <span className="font-bold text-amber-900">₹{advanceAmount}</span> (Advance) to this UPI ID</li>
                                            <li>Enter the transaction ID below</li>
                                        </ol>
                                    ) : (
                                        <p className="text-green-700 font-medium">
                                            ✅ No advance payment required! You can confirm your order directly.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Transaction ID Input Box */}
                            <div className={"bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-rose-100 p-6" + (advanceAmount === 0 ? " opacity-50 pointer-events-none" : "")}>
                                <h2 className="text-xl font-bold text-rose-800 font-serif mb-4">
                                    📝 Transaction Details
                                    {advanceAmount === 0 && <span className="text-sm font-normal text-gray-500 ml-2">(Not Required)</span>}
                                </h2>
                                <div>
                                    <label className="block text-sm font-medium text-rose-700 mb-2">
                                        UPI Transaction ID / Reference Number {advanceAmount > 0 ? '*' : ''}
                                    </label>
                                    <input
                                        type="text"
                                        value={transactionId}
                                        onChange={function (e) {
                                            // Only allow digits and max 12 characters
                                            const value = e.target.value.replace(/\D/g, '').slice(0, 12);
                                            setTransactionId(value);
                                        }}
                                        disabled={advanceAmount === 0}
                                        maxLength={12}
                                        className={"w-full px-4 py-3 border-2 border-rose-300 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-rose-400 outline-none transition-all bg-white text-lg font-mono" + (advanceAmount === 0 ? " bg-gray-100 cursor-not-allowed" : "")}
                                        placeholder={advanceAmount === 0 ? "Not required - No advance payment" : "Enter 12-digit UPI Ref No."}
                                    />
                                    <p className="text-xs text-rose-500 mt-2">
                                        {advanceAmount === 0 ? "No transaction ID needed for this order" : "Find this in your payment app's transaction history"}
                                    </p>
                                </div>
                            </div>

                            {/* WhatsApp Contact Box */}
                            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white">
                                <h2 className="text-xl font-bold font-serif mb-2 flex items-center">
                                    <MessageCircle className="mr-2" size={20} />
                                    Contact Shop Owner
                                </h2>
                                <p className="text-green-100 text-sm mb-4">
                                    Have questions? Contact us on WhatsApp
                                </p>
                                <button
                                    onClick={openWhatsApp}
                                    className="w-full bg-white text-green-600 py-3 rounded-xl font-bold hover:bg-green-50 transition-colors flex items-center justify-center"
                                >
                                    <MessageCircle size={20} className="mr-2" />
                                    Chat on WhatsApp: {SHOP_DETAILS.whatsappNumber}
                                </button>
                            </div>
                        </div>

                        {/* Right Column - Delivery & Order Summary */}
                        <div className="space-y-6">

                            {/* Delivery Details Form */}
                            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-rose-100 p-6">
                                <h2 className="text-xl font-bold text-rose-800 font-serif mb-6 flex items-center">
                                    <MapPin className="mr-2" size={20} />
                                    Delivery Details
                                </h2>

                                <div className="space-y-5">
                                    {/* Address Input */}
                                    <div>
                                        <label className="block text-sm font-medium text-rose-700 mb-1">
                                            Delivery Address *
                                        </label>
                                        <textarea
                                            value={address}
                                            onChange={function (e) { setAddress(e.target.value); }}
                                            rows={3}
                                            className="w-full px-4 py-3 border border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none transition-all bg-white/50 resize-none"
                                            placeholder="Enter complete delivery address"
                                        />
                                    </div>

                                    {/* Phone Input */}
                                    <div>
                                        <label className="block text-sm font-medium text-rose-700 mb-1">
                                            Contact Phone *
                                        </label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-400" size={18} />
                                            <input
                                                type="tel"
                                                value={phone}
                                                onChange={function (e) { setPhone(e.target.value); }}
                                                className="w-full pl-10 pr-4 py-3 border border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none transition-all bg-white/50"
                                                placeholder="Enter phone number"
                                            />
                                        </div>
                                    </div>

                                    {/* Notes Input */}
                                    <div>
                                        <label className="block text-sm font-medium text-rose-700 mb-1">
                                            Special Instructions (Optional)
                                        </label>
                                        <div className="relative">
                                            <FileText className="absolute left-3 top-3 text-rose-400" size={18} />
                                            <textarea
                                                value={notes}
                                                onChange={function (e) { setNotes(e.target.value); }}
                                                rows={2}
                                                className="w-full pl-10 pr-4 py-3 border border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none transition-all bg-white/50 resize-none"
                                                placeholder="Any special requests"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Order Summary Box */}
                            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-rose-100 overflow-hidden">
                                <div className="p-4 border-b border-rose-100">
                                    <h2 className="text-xl font-bold text-rose-800 font-serif">
                                        📦 Order Summary
                                    </h2>
                                </div>

                                <div className="max-h-80 overflow-y-auto">
                                    {Object.entries(groupedItems).map(function ([occasion, items]) {
                                        let occasionInfo = OCCASIONS[occasion];
                                        if (!occasionInfo) {
                                            occasionInfo = { name: occasion, emoji: '🌸', color: 'from-gray-400 to-gray-500' };
                                        }

                                        const occasionTotal = getOccasionTotal(items);
                                        const deliveryDate = deliveryDates?.[occasion];

                                        return (
                                            <div key={occasion} className="border-b border-rose-100 last:border-b-0">
                                                {/* Occasion Header */}
                                                <div className={'bg-gradient-to-r ' + occasionInfo.color + ' px-4 py-2 flex items-center justify-between'}>
                                                    <div className="flex items-center space-x-2 text-white">
                                                        <span className="text-lg">{occasionInfo.emoji}</span>
                                                        <span className="font-semibold text-sm">{occasionInfo.name}</span>
                                                    </div>
                                                    {deliveryDate && (
                                                        <div className="flex items-center space-x-1 text-white/90 text-xs">
                                                            <Calendar size={12} />
                                                            <span>{new Date(deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Items */}
                                                <div className="p-3 space-y-2 bg-white/50">
                                                    {items.map(function (item) {
                                                        return (
                                                            <div key={item.id} className="flex justify-between items-center text-sm">
                                                                <div>
                                                                    <span className="text-rose-800">{item.name}</span>
                                                                    <span className="text-rose-500 ml-2">×{item.quantity}</span>
                                                                </div>
                                                                <span className="font-semibold text-rose-700">₹{item.price * item.quantity}</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>

                                                {/* Occasion Subtotal */}
                                                <div className="px-4 py-2 bg-rose-50 flex justify-between items-center text-sm">
                                                    <span className="text-rose-600">Subtotal</span>
                                                    <span className="font-bold text-rose-700">₹{occasionTotal}</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Grand Total */}
                                <div className="p-4 bg-gradient-to-r from-rose-100 to-pink-100 border-t-2 border-rose-200">
                                    <div className="flex justify-between items-center text-xl font-bold text-rose-800">
                                        <span>Grand Total</span>
                                        <span>₹{getCartTotal()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 mt-6">
                        {/* Back Button */}
                        <button
                            onClick={function () { navigate('/cart'); }}
                            className="flex-1 flex items-center justify-center bg-white text-rose-600 border-2 border-rose-400 py-3 rounded-xl font-semibold hover:bg-rose-50 transition-all"
                        >
                            <ArrowLeft size={18} className="mr-2" />
                            Back to Cart
                        </button>

                        {/* Confirm Button */}
                        <button
                            onClick={handleSubmit}
                            disabled={loading || (advanceAmount > 0 && !transactionId)}
                            className="flex-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:from-rose-600 hover:to-pink-600 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <span className="flex items-center">
                                    <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></span>
                                    Placing Order...
                                </span>
                            ) : (
                                <>
                                    <span>Confirm Order</span>
                                    <Check size={18} />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </>
    );
}

// Export the component
export default Checkout;
