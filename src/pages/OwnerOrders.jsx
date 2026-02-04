// OwnerOrders.jsx - Owner orders management page
// Written by: Junior Developer
// This page lets the shop owner view and manage all orders

import { useState, useEffect } from 'react';
import { RefreshCw, Search, Calendar, User, Check, Clock, Eye, X, Download } from 'lucide-react';
import { orderApi, billingApi } from '../services/api';
import Navbar from '../components/Navbar';
import BillModal from '../components/BillModal';
import toast from 'react-hot-toast';

// Order status configuration
// We have two statuses: PENDING (red) and READY (green)
const ORDER_STATUSES = {
    PENDING: { label: 'Pending', color: 'bg-red-500 text-white', icon: Clock },
    READY: { label: 'Ready', color: 'bg-green-500 text-white', icon: Check },
};

// Occasions configuration with colors
const OCCASIONS = {
    'marriage': { name: 'Marriage', emoji: '💒', color: 'from-rose-500 to-pink-500', bgColor: 'bg-rose-50' },
    'haldi': { name: 'Haldi', emoji: '🌼', color: 'from-yellow-400 to-amber-500', bgColor: 'bg-yellow-50' },
    'engagement': { name: 'Engagement', emoji: '💍', color: 'from-purple-500 to-pink-500', bgColor: 'bg-purple-50' },
    'reception': { name: 'Reception', emoji: '🎉', color: 'from-indigo-500 to-purple-500', bgColor: 'bg-indigo-50' },
};

// Demo product images for fallback
const PRODUCT_IMAGES = {
    'Rose Malai': 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=200&h=200&fit=crop',
    'Tuberose Malai': 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=200&h=200&fit=crop',
    'Kai Chendu': 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=200&h=200&fit=crop',
    'Konda Thundu': 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=200&h=200&fit=crop',
    'Konda Thundu Stone Model': 'https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=200&h=200&fit=crop',
};

// Main OwnerOrders Component
function OwnerOrders() {
    // State for orders list
    const [orders, setOrders] = useState([]);

    // State for loading
    const [loading, setLoading] = useState(true);

    // State for search input
    const [searchTerm, setSearchTerm] = useState('');

    // State for date filter
    const [dateFilter, setDateFilter] = useState('');

    // State for status filter
    const [statusFilter, setStatusFilter] = useState('');

    // State for selected order in modal
    const [selectedOrder, setSelectedOrder] = useState(null);

    // State to show/hide modal
    const [showModal, setShowModal] = useState(false);

    // State for bill modal
    const [showBillModal, setShowBillModal] = useState(false);
    const [billPdfUrl, setBillPdfUrl] = useState(null);
    const [selectedBillOrderId, setSelectedBillOrderId] = useState(null);

    // Fetch orders when page loads
    useEffect(function () {
        console.log('OwnerOrders page loaded');
        fetchOrders();
    }, []);

    // Function to fetch all orders from API
    async function fetchOrders() {
        console.log('Fetching all orders...');
        setLoading(true);

        try {
            const response = await orderApi.getAllOrders();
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

    // Function to mark an order as ready for a specific delivery date
    async function handleMarkReady(orderId, deliveryDate) {
        console.log('Marking order', orderId, 'as ready for date', deliveryDate);

        try {
            // Update the overall order status to READY
            await orderApi.updateOrderStatus(orderId, 'READY');
            toast.success('Marked as Ready!');

            // Refresh orders from backend
            fetchOrders();
        } catch (error) {
            console.error('API call failed:', error);
            toast.error('Failed to update status');

            // Still update local state for UI feedback
            const updatedOrders = [];

            for (let i = 0; i < orders.length; i++) {
                const order = orders[i];

                if (order.id === orderId) {
                    // Update this order
                    const newReadyDates = { ...order.readyDates, [deliveryDate]: true };

                    // Get all unique delivery dates from items
                    const allDates = [];
                    const items = order.items || [];
                    for (let j = 0; j < items.length; j++) {
                        const date = items[j].deliveryDate;
                        if (allDates.indexOf(date) === -1) {
                            allDates.push(date);
                        }
                    }

                    // Check if all dates are ready
                    let allReady = true;
                    for (let j = 0; j < allDates.length; j++) {
                        if (!newReadyDates[allDates[j]]) {
                            allReady = false;
                            break;
                        }
                    }

                    const updatedOrder = {
                        ...order,
                        readyDates: newReadyDates,
                        status: allReady ? 'READY' : 'PENDING',
                    };

                    updatedOrders.push(updatedOrder);
                } else {
                    updatedOrders.push(order);
                }
            }

            setOrders(updatedOrders);
        }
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

    // Function to group order items by occasion
    function getItemsByOccasion(order) {
        console.log('Grouping items by occasion for order:', order.id);

        const grouped = {};
        const items = order.items || [];

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const occasion = item.occasion || 'other';

            if (!grouped[occasion]) {
                grouped[occasion] = [];
            }
            grouped[occasion].push(item);
        }

        return grouped;
    }

    // Function to group order items by delivery date
    function getItemsByDate(order) {
        console.log('Grouping items by date for order:', order.id);

        const grouped = {};
        const items = order.items || [];

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const date = item.deliveryDate || 'Unknown';

            if (!grouped[date]) {
                grouped[date] = [];
            }
            grouped[date].push(item);
        }

        return grouped;
    }

    // Function to get occasion info
    function getOccasionInfo(occasion) {
        if (OCCASIONS[occasion]) {
            return OCCASIONS[occasion];
        }
        return { name: occasion, emoji: '🌸', color: 'from-gray-400 to-gray-500', bgColor: 'bg-gray-50' };
    }

    // Function to format date for display
    function formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        });
    }

    // Function to open view modal
    function handleViewOrder(order) {
        console.log('Opening modal for order:', order.id);
        setSelectedOrder(order);
        setShowModal(true);
    }

    // Function to close modal
    function closeModal() {
        console.log('Closing modal');
        setShowModal(false);
        setSelectedOrder(null);
    }

    // Function to download bill PDF (opens preview modal)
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

    // Function to filter orders based on search and filters
    function getFilteredOrders() {
        const filteredOrders = [];

        for (let i = 0; i < orders.length; i++) {
            const order = orders[i];

            // Check search term
            let matchesSearch = true;
            if (searchTerm) {
                const searchLower = searchTerm.toLowerCase();
                const orderIdMatch = order.id.toLowerCase().includes(searchLower);
                const customerNameMatch = order.customer && order.customer.name &&
                    order.customer.name.toLowerCase().includes(searchLower);
                matchesSearch = orderIdMatch || customerNameMatch;
            }

            // Check date filter
            let matchesDate = true;
            if (dateFilter) {
                matchesDate = false;
                const items = order.items || [];
                for (let j = 0; j < items.length; j++) {
                    if (items[j].deliveryDate === dateFilter) {
                        matchesDate = true;
                        break;
                    }
                }
            }

            // Check status filter
            let matchesStatus = true;
            if (statusFilter) {
                matchesStatus = order.status === statusFilter;
            }

            // Add to filtered list if all conditions match
            if (matchesSearch && matchesDate && matchesStatus) {
                filteredOrders.push(order);
            }
        }

        return filteredOrders;
    }

    // Get filtered orders
    const filteredOrders = getFilteredOrders();

    // Render the page
    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-8 px-4">
                <div className="max-w-7xl mx-auto">

                    {/* Page Header */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-white font-serif mb-2">
                                📋 Orders Management
                            </h1>
                            <p className="text-slate-300">
                                Track and manage order status by delivery date
                            </p>
                        </div>
                        <button
                            onClick={fetchOrders}
                            className="flex items-center bg-white/10 text-white px-4 py-2 rounded-xl border border-white/20 hover:bg-white/20 transition-all"
                        >
                            <RefreshCw size={18} className="mr-2" />
                            Refresh
                        </button>
                    </div>

                    {/* Status Legend Box */}
                    <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 p-4 mb-6">
                        <div className="flex flex-wrap items-center gap-6">
                            <span className="text-slate-300 font-medium">Status Legend:</span>
                            <div className="flex items-center space-x-2">
                                <span className="px-3 py-1 rounded-full bg-red-500 text-white text-sm font-semibold flex items-center">
                                    <Clock size={14} className="mr-1" />
                                    PENDING
                                </span>
                                <span className="text-slate-400 text-sm">Order placed, not yet ready</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="px-3 py-1 rounded-full bg-green-500 text-white text-sm font-semibold flex items-center">
                                    <Check size={14} className="mr-1" />
                                    READY
                                </span>
                                <span className="text-slate-400 text-sm">Order is ready for delivery</span>
                            </div>
                        </div>
                    </div>

                    {/* Filters Box */}
                    <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 p-4 mb-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            {/* Search Input */}
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={function (e) { setSearchTerm(e.target.value); }}
                                    placeholder="Search by Order ID or Customer..."
                                    className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none"
                                />
                            </div>

                            {/* Date Filter */}
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="date"
                                    value={dateFilter}
                                    onChange={function (e) { setDateFilter(e.target.value); }}
                                    className="pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none"
                                />
                            </div>

                            {/* Status Filter */}
                            <select
                                value={statusFilter}
                                onChange={function (e) { setStatusFilter(e.target.value); }}
                                className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none appearance-none cursor-pointer"
                            >
                                <option value="" className="text-gray-800">All Status</option>
                                <option value="PENDING" className="text-gray-800">Pending Only</option>
                                <option value="READY" className="text-gray-800">Ready Only</option>
                            </select>
                        </div>
                    </div>

                    {/* Loading Spinner */}
                    {loading && (
                        <div className="flex items-center justify-center py-16">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-400"></div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && filteredOrders.length === 0 && (
                        <div className="text-center py-16">
                            <p className="text-slate-300 text-lg">No orders found</p>
                        </div>
                    )}

                    {/* Orders List */}
                    {!loading && filteredOrders.length > 0 && (
                        <div className="space-y-6">
                            {filteredOrders.map(function (order) {
                                const itemsByDate = getItemsByDate(order);

                                return (
                                    <div key={order.id} className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden">

                                        {/* Order Header */}
                                        <div className="bg-white/5 p-4 border-b border-white/10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                            <div className="flex items-center space-x-4">
                                                <div>
                                                    <p className="text-white font-mono font-bold text-lg">{order.id}</p>
                                                    <div className="flex items-center text-slate-400 text-sm mt-1">
                                                        <User size={14} className="mr-1" />
                                                        {order.customer?.name} ({order.customer?.email}) • {order.customer?.phone}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-4">
                                                {/* View Button */}
                                                <button
                                                    onClick={function () { handleViewOrder(order); }}
                                                    className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                                                >
                                                    <Eye size={16} className="mr-2" />
                                                    View
                                                </button>
                                                {/* Download Bill Button */}
                                                <button
                                                    onClick={function () { handleDownloadBill(order.id); }}
                                                    className="flex items-center bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                                                >
                                                    <Download size={16} className="mr-2" />
                                                    Bill
                                                </button>
                                                <span className="text-white font-bold text-xl">₹{order.total}</span>
                                                <span className={'px-4 py-2 rounded-full text-sm font-bold flex items-center ' + (ORDER_STATUSES[order.status]?.color || 'bg-gray-500 text-white')}>
                                                    {order.status === 'READY' ? <Check size={16} className="mr-1" /> : <Clock size={16} className="mr-1" />}
                                                    {ORDER_STATUSES[order.status]?.label || order.status}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Items grouped by Delivery Date */}
                                        <div className="p-4 space-y-4">
                                            {Object.entries(itemsByDate).map(function ([date, items]) {
                                                const dateStatus = getDateStatus(order, date);
                                                const isReady = dateStatus === 'READY';

                                                return (
                                                    <div key={date} className={'rounded-xl border-2 overflow-hidden ' + (isReady ? 'border-green-500/50' : 'border-red-500/50')}>

                                                        {/* Date Header */}
                                                        <div className={'p-3 flex items-center justify-between ' + (isReady ? 'bg-green-500/20' : 'bg-red-500/20')}>
                                                            <div className="flex items-center space-x-3">
                                                                <Calendar size={18} className={isReady ? 'text-green-400' : 'text-red-400'} />
                                                                <span className="text-white font-semibold">{formatDate(date)}</span>
                                                                <span className={'px-2 py-0.5 rounded text-xs font-bold ' + (isReady ? 'bg-green-500 text-white' : 'bg-red-500 text-white')}>
                                                                    {isReady ? 'READY' : 'PENDING'}
                                                                </span>
                                                            </div>

                                                            {/* Mark Ready Button - only show if not ready */}
                                                            {!isReady && (
                                                                <button
                                                                    onClick={function () { handleMarkReady(order.id, date); }}
                                                                    className="flex items-center bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                                                                >
                                                                    <Check size={16} className="mr-2" />
                                                                    Mark Ready
                                                                </button>
                                                            )}
                                                        </div>

                                                        {/* Items for this date */}
                                                        <div className="p-3 space-y-2">
                                                            {items.map(function (item, i) {
                                                                const occasionInfo = getOccasionInfo(item.occasion);

                                                                return (
                                                                    <div key={i} className="flex items-center justify-between text-white/90">
                                                                        <div className="flex items-center space-x-2">
                                                                            <span>{occasionInfo.emoji}</span>
                                                                            <span>{item.productName}</span>
                                                                            <span className="text-slate-400">×{item.quantity}</span>
                                                                        </div>
                                                                        <span className="text-slate-400 text-sm">{occasionInfo.name}</span>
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

            {/* View Order Modal */}
            {showModal && selectedOrder && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">

                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-rose-500 to-pink-500 p-6 text-white flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold font-serif">Order Details</h2>
                                <p className="text-white/80 font-mono">{selectedOrder.id}</p>
                            </div>
                            <button
                                onClick={closeModal}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">

                            {/* Customer Info Box */}
                            <div className="bg-rose-50 rounded-xl p-4 mb-6">
                                <h3 className="text-rose-800 font-semibold mb-2 flex items-center">
                                    <User size={18} className="mr-2" />
                                    Customer Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                    <p><span className="text-rose-600">Name:</span> <span className="font-medium text-rose-800">{selectedOrder.customer?.name}</span></p>
                                    <p><span className="text-rose-600">Phone:</span> <span className="font-medium text-rose-800">{selectedOrder.customer?.phone}</span></p>
                                    <p className="md:col-span-2"><span className="text-rose-600">Address:</span> <span className="font-medium text-rose-800">{selectedOrder.customer?.address || 'Not provided'}</span></p>
                                    <p><span className="text-rose-600">Transaction ID:</span> <span className="font-medium text-rose-800 font-mono">{selectedOrder.transactionId || 'N/A'}</span></p>
                                </div>
                            </div>

                            {/* Items Grouped by Occasion */}
                            <h3 className="text-rose-800 font-semibold mb-4">Order Items by Occasion</h3>
                            <div className="space-y-6">
                                {Object.entries(getItemsByOccasion(selectedOrder)).map(function ([occasion, items]) {
                                    const occasionInfo = getOccasionInfo(occasion);

                                    // Calculate occasion total
                                    let occasionTotal = 0;
                                    for (let i = 0; i < items.length; i++) {
                                        occasionTotal = occasionTotal + (items[i].price * items[i].quantity);
                                    }

                                    return (
                                        <div key={occasion} className="rounded-2xl overflow-hidden border border-rose-100">

                                            {/* Occasion Header */}
                                            <div className={'bg-gradient-to-r ' + occasionInfo.color + ' p-4 text-white'}>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-3">
                                                        <span className="text-2xl">{occasionInfo.emoji}</span>
                                                        <span className="text-xl font-bold">{occasionInfo.name}</span>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-white/80 text-sm">Subtotal</p>
                                                        <p className="text-xl font-bold">₹{occasionTotal}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Items List */}
                                            <div className={occasionInfo.bgColor + ' p-4 space-y-4'}>
                                                {items.map(function (item, i) {
                                                    // Get image URL
                                                    let imageUrl = item.image;
                                                    if (!imageUrl) {
                                                        imageUrl = PRODUCT_IMAGES[item.productName];
                                                    }
                                                    if (!imageUrl) {
                                                        imageUrl = 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=200&h=200&fit=crop';
                                                    }

                                                    return (
                                                        <div key={i} className="bg-white rounded-xl p-4 flex items-center space-x-4 shadow-sm">
                                                            {/* Product Image */}
                                                            <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                                                <img
                                                                    src={imageUrl}
                                                                    alt={item.productName}
                                                                    className="w-full h-full object-cover"
                                                                    onError={function (e) {
                                                                        e.target.src = 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=200&h=200&fit=crop';
                                                                    }}
                                                                />
                                                            </div>

                                                            {/* Product Details */}
                                                            <div className="flex-1">
                                                                <h4 className="font-semibold text-rose-800">{item.productName}</h4>
                                                                <div className="flex items-center space-x-4 text-sm text-rose-600 mt-1">
                                                                    <span>Qty: {item.quantity}</span>
                                                                    <span>₹{item.price} each</span>
                                                                </div>
                                                                <div className="flex items-center text-sm text-rose-500 mt-1">
                                                                    <Calendar size={14} className="mr-1" />
                                                                    Delivery: {formatDate(item.deliveryDate)}
                                                                </div>
                                                            </div>

                                                            {/* Item Total */}
                                                            <div className="text-right">
                                                                <p className="text-lg font-bold text-rose-800">₹{item.price * item.quantity}</p>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Grand Total */}
                            <div className="mt-6 bg-gradient-to-r from-rose-500 to-pink-500 rounded-xl p-4 text-white flex items-center justify-between">
                                <span className="text-lg font-semibold">Grand Total</span>
                                <span className="text-2xl font-bold">₹{selectedOrder.total}</span>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="border-t border-rose-100 p-4 flex justify-end">
                            <button
                                onClick={closeModal}
                                className="bg-rose-500 hover:bg-rose-600 text-white px-6 py-2 rounded-xl font-semibold transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Bill Preview Modal */}
            <BillModal
                isOpen={showBillModal}
                onClose={closeBillModal}
                pdfUrl={billPdfUrl}
                orderId={selectedBillOrderId}
                onDownload={function () {
                    // The download is handled inside BillModal, but we can add tracking here if needed
                }}
            />
        </>
    );
}

// Export the component
export default OwnerOrders;
