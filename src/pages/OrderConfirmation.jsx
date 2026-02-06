import { useState } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { CheckCircle, Download, CreditCard, Copy, Check } from 'lucide-react';
import { billingApi } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

const OrderConfirmation = () => {
    const location = useLocation();
    const { orderId, total } = location.state || {};
    const [transactionId, setTransactionId] = useState('');
    const [copied, setCopied] = useState(false);
    const [downloading, setDownloading] = useState(false);

    if (!orderId) {
        return <Navigate to="/products" replace />;
    }

    const handleCopyOrderId = () => {
        navigator.clipboard.writeText(orderId);
        setCopied(true);
        toast.success('Order ID copied!');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadBill = async () => {
        setDownloading(true);
        try {
            // Call the real PDF API
            const response = await billingApi.downloadBill(orderId);

            // Create download link from blob
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `bill_${orderId}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success('Bill downloaded!');
        } catch (error) {
            console.error('Error downloading bill:', error);
            toast.error('Failed to download bill. Please try again.');
        } finally {
            setDownloading(false);
        }
    };

    const handleSubmitTransaction = () => {
        if (!transactionId.trim()) {
            toast.error('Please enter transaction ID');
            return;
        }
        toast.success('Transaction ID submitted! We will verify and confirm your order.');
        setTransactionId('');
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 py-8 px-4">
                <div className="max-w-2xl mx-auto">
                    {/* Success Animation */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-4 animate-bounce">
                            <CheckCircle className="text-green-500" size={48} />
                        </div>
                        <h1 className="text-3xl font-bold text-green-600 font-serif mb-2">
                            Order Placed Successfully! 🎉
                        </h1>
                        <p className="text-rose-600">
                            Thank you for your order. We'll make your wedding beautiful!
                        </p>
                    </div>

                    {/* Order Details Card */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-rose-100 p-6 mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-rose-800 font-serif">
                                Order Details
                            </h2>
                            <button
                                onClick={handleCopyOrderId}
                                className="flex items-center text-rose-600 hover:text-rose-800 transition-colors"
                            >
                                {copied ? <Check size={18} /> : <Copy size={18} />}
                                <span className="ml-1 text-sm">Copy ID</span>
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-rose-100">
                                <span className="text-rose-600">Order ID:</span>
                                <span className="font-bold text-rose-800 font-mono">{orderId}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-rose-100">
                                <span className="text-rose-600">Total Amount:</span>
                                <span className="font-bold text-rose-800 text-xl">₹{total}</span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-rose-600">Status:</span>
                                <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold flex items-center">
                                    ⏳ PENDING
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={handleDownloadBill}
                            disabled={downloading}
                            className="w-full mt-6 flex items-center justify-center bg-gradient-to-r from-rose-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:from-rose-600 hover:to-pink-600 transition-all shadow-md disabled:opacity-50"
                        >
                            <Download size={18} className="mr-2" />
                            {downloading ? 'Downloading...' : 'Download Bill (PDF)'}
                        </button>
                    </div>

                    {/* Payment Instructions */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-rose-100 p-6 mb-6">
                        <h2 className="text-xl font-bold text-rose-800 font-serif mb-4 flex items-center">
                            <CreditCard className="mr-2" size={20} />
                            Payment Instructions
                        </h2>

                        <div className="bg-rose-50 rounded-xl p-4 mb-4">
                            <p className="text-rose-700 mb-2">
                                Please make payment using one of the following methods:
                            </p>
                            <ul className="text-rose-600 space-y-2 text-sm">
                                <li>• UPI: <span className="font-mono font-semibold">{import.meta.env.VITE_UPI_ID || 'kaala1983@oksbi'}</span></li>
                                <li>• Bank Transfer: {import.meta.env.VITE_BANK_NAME || 'SRI UCHIMAKALI VILAS'}</li>
                                <li>• Account: {import.meta.env.VITE_BANK_ACCOUNT || '1234567890'}</li>
                                <li>• IFSC: {import.meta.env.VITE_BANK_IFSC || 'SBIN0001234'}</li>
                            </ul>
                        </div>

                        <div className="space-y-3">
                            <label className="block text-sm font-medium text-rose-700">
                                Enter Transaction ID after payment:
                            </label>
                            <input
                                type="text"
                                value={transactionId}
                                onChange={(e) => setTransactionId(e.target.value)}
                                className="w-full px-4 py-3 border border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none bg-white/50"
                                placeholder="Enter your transaction/UTR ID"
                            />
                            <button
                                onClick={handleSubmitTransaction}
                                className="w-full bg-green-500 text-white py-3 rounded-xl font-semibold hover:bg-green-600 transition-all"
                            >
                                Submit Transaction ID
                            </button>
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link
                            to="/my-orders"
                            className="flex-1 text-center bg-white text-rose-600 border-2 border-rose-400 py-3 rounded-xl font-semibold hover:bg-rose-50 transition-all"
                        >
                            View My Orders
                        </Link>
                        <Link
                            to="/products"
                            className="flex-1 text-center bg-gradient-to-r from-rose-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:from-rose-600 hover:to-pink-600 transition-all shadow-lg"
                        >
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </>
    );
};

export default OrderConfirmation;
