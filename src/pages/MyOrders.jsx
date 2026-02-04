// MyOrders.jsx - Customer orders page
// Written by: Junior Developer
// This page shows all orders placed by the customer

import { useState, useEffect } from 'react';
import { Package, Calendar, Clock, RefreshCw, Check, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { orderApi, billingApi } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BillModal from '../components/BillModal';
import toast from 'react-hot-toast';

// Occasions configuration
const OCCASIONS = {
    'marriage': { name: 'Marriage', emoji: '💒' },
    'haldi': { name: 'Haldi', emoji: '🌼' },
    'engagement': { name: 'Engagement', emoji: '💍' },
    'reception': { name: 'Reception', emoji: '🎉' },
};

// Order status configuration
const ORDER_STATUSES = {
    PENDING: { label: 'Pending', color: 'bg-red-100 text-red-800', icon: Clock },
    READY: { label: 'Ready', color: 'bg-green-100 text-green-800', icon: Check },
};

// Main MyOrders Component
function MyOrders() {
    // Get user from auth context
    const { user } = useAuth();

    // State to store orders
    const [orders, setOrders] = useState([]);

    // State for loading
    const [loading, setLoading] = useState(true);

    // State for bill modal
    const [showBillModal, setShowBillModal] = useState(false);
    const [billPdfUrl, setBillPdfUrl] = useState(null);
    const [selectedBillOrderId, setSelectedBillOrderId] = useState(null);

    // Fetch orders when page loads
    useEffect(function () {
        console.log('MyOrders page loaded');
        fetchOrders();
    }, []);

    // Function to fetch orders from API
    async function fetchOrders() {
        console.log('Fetching orders...');
        setLoading(true);

        try {
            const response = await orderApi.getUserOrders(user?.id);
            console.log('Orders response:', response);

            const ordersData = response.data || [];
            console.log('Orders received:', ordersData.length);

            setOrders(ordersData);
        } catch (error) {
            console.error('Error fetching orders:', error);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }

    // Function to get status color
    function getStatusColor(status) {
        if (ORDER_STATUSES[status]) {
            return ORDER_STATUSES[status].color;
        }
        return 'bg-gray-100 text-gray-800';
    }

    // Function to get status label
    function getStatusLabel(status) {
        if (ORDER_STATUSES[status]) {
            return ORDER_STATUSES[status].label;
        }
        return status;
    }

    // Function to get occasion info
    function getOccasionInfo(occasion) {
        if (OCCASIONS[occasion]) {
            return OCCASIONS[occasion];
        }
        return { name: occasion, emoji: '🌸' };
    }

    // Function to format date
    function formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        });
    }

    // Function to group order items by delivery date
    function getItemsByDate(order) {
        console.log('Grouping items by date for order:', order.id);

        const grouped = {};
        const items = order.items || [];

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const date = item.deliveryDate || 'Not specified';

            if (!grouped[date]) {
                grouped[date] = [];
            }
            grouped[date].push(item);
        }

        return grouped;
    }

    // Function to get status for a specific delivery date
    function getDateStatus(order, deliveryDate) {
        // If readyDates has this specific date marked, use that
        if (order.readyDates && order.readyDates[deliveryDate]) {
            return 'READY';
        }
        // Otherwise, fall back to the overall order status
        return order.status || 'PENDING';
    }

    // Function to download bill PDF
    async function handleDownloadBill(orderId) {
        console.log('Fetching bill for preview:', orderId);

        // Show loading toast
        const toastId = toast.loading('Generating bill preview...');

        try {
            const response = await billingApi.downloadBill(orderId);
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);

            setBillPdfUrl(url);
            setSelectedBillOrderId(orderId);
            setShowBillModal(true);

            toast.dismiss(toastId);
        } catch (error) {
            console.error('Error fetching bill:', error);
            toast.error('Failed to load bill preview', { id: toastId });
        }
    }

    // Function to close bill modal
    function closeBillModal() {
        setShowBillModal(false);
        if (billPdfUrl) {
            URL.revokeObjectURL(billPdfUrl);
            setBillPdfUrl(null);
        }
        setSelectedBillOrderId(null);
    }

    // Render the page
    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 py-8 px-4">
                <div className="max-w-4xl mx-auto">

                    {/* Page Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-rose-800 font-serif mb-2">
                                📦 My Orders
                            </h1>
                            <p className="text-rose-600">
                                Track your SRI UCHIMAKALI VILAS orders ({orders.length} found)
                            </p>
                        </div>
                        <button
                            onClick={fetchOrders}
                            className="flex items-center bg-white text-rose-600 px-4 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 transition-all"
                        >
                            <RefreshCw size={18} className="mr-2" />
                            Refresh
                        </button>
                    </div>

                    {/* Status Legend Box */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-rose-100 p-4 mb-6">
                        <div className="flex flex-wrap items-center gap-6">
                            <span className="text-rose-600 font-medium">Order Status:</span>
                            <div className="flex items-center space-x-2">
                                <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-sm font-semibold flex items-center">
                                    <Clock size={14} className="mr-1" />
                                    PENDING
                                </span>
                                <span className="text-rose-500 text-sm">Being prepared</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-semibold flex items-center">
                                    <Check size={14} className="mr-1" />
                                    READY
                                </span>
                                <span className="text-rose-500 text-sm">Ready for delivery</span>
                            </div>
                        </div>
                    </div>

                    {/* Loading Spinner */}
                    {loading && (
                        <div className="flex items-center justify-center py-16">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-600"></div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && orders.length === 0 && (
                        <div className="text-center py-16">
                            <Package size={80} className="mx-auto text-rose-300 mb-6" />
                            <h2 className="text-2xl font-bold text-rose-800 font-serif mb-4">
                                No Orders Yet
                            </h2>
                            <p className="text-rose-600">
                                Start shopping to place your first order!
                            </p>
                        </div>
                    )}

                    {/* Orders List */}
                    {!loading && orders.length > 0 && (
                        <div className="space-y-6">
                            {orders.map(function (order) {
                                const itemsByDate = getItemsByDate(order);

                                return (
                                    <div
                                        key={order.id}
                                        className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-rose-100 overflow-hidden"
                                    >
                                        {/* Order Header */}
                                        <div className="p-4 border-b border-rose-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                            <div>
                                                <p className="font-mono font-bold text-rose-800 text-lg">
                                                    #{order.id}
                                                </p>
                                                <div className="flex items-center text-rose-600 text-sm mt-1">
                                                    <Calendar size={14} className="mr-1" />
                                                    {new Date(order.createdAt).toLocaleDateString()}
                                                    <Clock size={14} className="ml-3 mr-1" />
                                                    {new Date(order.createdAt).toLocaleTimeString()}
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-4">
                                                <button
                                                    onClick={function () { handleDownloadBill(order.id); }}
                                                    className="flex items-center bg-rose-500 hover:bg-rose-600 text-white px-3 py-2 rounded-lg font-semibold text-sm transition-colors"
                                                >
                                                    <Download size={16} className="mr-1" />
                                                    Bill
                                                </button>
                                                <span className={'px-4 py-2 rounded-full text-sm font-bold flex items-center ' + getStatusColor(order.status)}>
                                                    {order.status === 'READY' ? <Check size={16} className="mr-1" /> : <Clock size={16} className="mr-1" />}
                                                    {getStatusLabel(order.status)}
                                                </span>
                                                <span className="text-xl font-bold text-rose-800">
                                                    ₹{order.total}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Items grouped by Delivery Date */}
                                        <div className="p-4 space-y-4">
                                            {Object.entries(itemsByDate).map(function ([date, items]) {
                                                const dateStatus = getDateStatus(order, date);
                                                const isReady = dateStatus === 'READY';

                                                return (
                                                    <div key={date} className={'rounded-xl border-2 overflow-hidden ' + (isReady ? 'border-green-300' : 'border-red-300')}>

                                                        {/* Date Header */}
                                                        <div className={'p-3 flex items-center justify-between ' + (isReady ? 'bg-green-50' : 'bg-red-50')}>
                                                            <div className="flex items-center space-x-3">
                                                                <Calendar size={18} className={isReady ? 'text-green-600' : 'text-red-600'} />
                                                                <span className="text-rose-800 font-semibold">{formatDate(date)}</span>
                                                            </div>
                                                            <span className={'px-3 py-1 rounded-full text-xs font-bold ' + (isReady ? 'bg-green-500 text-white' : 'bg-red-500 text-white')}>
                                                                {isReady ? '✓ READY' : '⏳ PENDING'}
                                                            </span>
                                                        </div>

                                                        {/* Items for this date */}
                                                        <div className="p-3 space-y-2 bg-white">
                                                            {items.map(function (item, i) {
                                                                const occasionInfo = getOccasionInfo(item.occasion);

                                                                return (
                                                                    <div key={i} className="flex items-center justify-between text-rose-800">
                                                                        <div className="flex items-center space-x-2">
                                                                            <span>{occasionInfo.emoji}</span>
                                                                            <span className="font-medium">{item.productName}</span>
                                                                            <span className="text-rose-500">×{item.quantity}</span>
                                                                        </div>
                                                                        <span className="text-rose-500 text-sm">{occasionInfo.name}</span>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
            {/* Bill Preview Modal */}
            <BillModal
                isOpen={showBillModal}
                onClose={closeBillModal}
                pdfUrl={billPdfUrl}
                orderId={selectedBillOrderId}
            />

            {/* Footer */}
            <Footer />
        </>
    );
}

// Export the component
export default MyOrders;
