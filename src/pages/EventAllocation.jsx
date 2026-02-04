import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ArrowRight, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

const EVENT_TYPES = [
    { value: 'marriage', label: 'Marriage Day' },
    { value: 'engagement', label: 'Engagement Day' },
    { value: 'haldi', label: 'Haldi Day' },
    { value: 'reception', label: 'Reception Day' },
];

const EventAllocation = () => {
    const { cartItems, eventAllocations, setAllocations } = useCart();
    const navigate = useNavigate();
    const [allocations, setLocalAllocations] = useState([]);

    useEffect(() => {
        // Initialize allocations from cart items or existing allocations
        const initialAllocations = cartItems.map((item) => {
            const existing = eventAllocations.find(a => a.productId === item.id);
            return {
                productId: item.id,
                productName: item.name,
                quantity: item.quantity,
                eventType: existing?.eventType || '',
                deliveryDate: existing?.deliveryDate || '',
            };
        });
        setLocalAllocations(initialAllocations);
    }, [cartItems, eventAllocations]);

    const handleAllocationChange = (productId, field, value) => {
        setLocalAllocations(prev =>
            prev.map(alloc =>
                alloc.productId === productId
                    ? { ...alloc, [field]: value }
                    : alloc
            )
        );
    };

    const handleProceed = () => {
        // Validate all allocations
        const incomplete = allocations.find(a => !a.eventType || !a.deliveryDate);
        if (incomplete) {
            toast.error('Please fill in event type and delivery date for all items');
            return;
        }

        // Check dates are in the future
        const today = new Date().toISOString().split('T')[0];
        const pastDate = allocations.find(a => a.deliveryDate < today);
        if (pastDate) {
            toast.error('Delivery date must be in the future');
            return;
        }

        setAllocations(allocations);
        navigate('/checkout');
    };

    if (cartItems.length === 0) {
        navigate('/cart');
        return null;
    }

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 py-8 px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Progress Steps */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center">
                                <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">✓</div>
                                <span className="ml-2 text-green-600 font-medium">Cart</span>
                            </div>
                            <div className="w-16 h-1 bg-rose-300"></div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                                <span className="ml-2 text-rose-600 font-medium">Event Allocation</span>
                            </div>
                            <div className="w-16 h-1 bg-gray-300"></div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm font-bold">3</div>
                                <span className="ml-2 text-gray-500 font-medium">Checkout</span>
                            </div>
                        </div>
                    </div>

                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-rose-800 font-serif mb-2">
                            📅 Event Allocation
                        </h1>
                        <p className="text-rose-600">
                            Assign your products to different wedding events
                        </p>
                    </div>

                    {/* Allocations Table */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-rose-100 overflow-hidden mb-6">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gradient-to-r from-rose-100 to-pink-100">
                                    <tr>
                                        <th className="text-left py-4 px-6 font-semibold text-rose-800">Item</th>
                                        <th className="text-center py-4 px-6 font-semibold text-rose-800">Quantity</th>
                                        <th className="text-center py-4 px-6 font-semibold text-rose-800">Event Type</th>
                                        <th className="text-center py-4 px-6 font-semibold text-rose-800">Delivery Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allocations.map((alloc) => (
                                        <tr key={alloc.productId} className="border-b border-rose-100 last:border-b-0">
                                            <td className="py-4 px-6 font-semibold text-rose-800">
                                                {alloc.productName}
                                            </td>
                                            <td className="text-center py-4 px-6 text-rose-700">
                                                {alloc.quantity}
                                            </td>
                                            <td className="py-4 px-6">
                                                <select
                                                    value={alloc.eventType}
                                                    onChange={(e) => handleAllocationChange(alloc.productId, 'eventType', e.target.value)}
                                                    className="w-full px-4 py-2 border border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none bg-white text-rose-800"
                                                >
                                                    <option value="">Select Event</option>
                                                    {EVENT_TYPES.map((event) => (
                                                        <option key={event.value} value={event.value}>
                                                            {event.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="relative">
                                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-400" size={18} />
                                                    <input
                                                        type="date"
                                                        value={alloc.deliveryDate}
                                                        onChange={(e) => handleAllocationChange(alloc.productId, 'deliveryDate', e.target.value)}
                                                        min={new Date().toISOString().split('T')[0]}
                                                        className="w-full pl-10 pr-4 py-2 border border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none bg-white text-rose-800"
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        <button
                            onClick={() => navigate('/cart')}
                            className="flex-1 flex items-center justify-center bg-white text-rose-600 border-2 border-rose-400 py-3 rounded-xl font-semibold hover:bg-rose-50 transition-all"
                        >
                            <ArrowLeft size={18} className="mr-2" />
                            Back to Cart
                        </button>
                        <button
                            onClick={handleProceed}
                            className="flex-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:from-rose-600 hover:to-pink-600 transition-all shadow-lg"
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
};

export default EventAllocation;
