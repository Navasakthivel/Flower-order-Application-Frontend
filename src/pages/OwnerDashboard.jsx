import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Calendar, DollarSign, TrendingUp, Users, ShoppingBag } from 'lucide-react';
import { dashboardApi, orderApi } from '../services/api';
import Navbar from '../components/Navbar';

const OwnerDashboard = () => {
    const [stats, setStats] = useState({
        ordersToday: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        upcomingDeliveries: 0,
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [statsRes, ordersRes] = await Promise.all([
                dashboardApi.getStats(),
                orderApi.getAllOrders(),
            ]);
            setStats(statsRes.data);
            setRecentOrders(ordersRes.data.slice(0, 5));
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            // Demo data
            setStats({
                ordersToday: 12,
                totalRevenue: 45600,
                pendingOrders: 5,
                upcomingDeliveries: 8,
            });
            setRecentOrders([
                { id: 'WF12345', customer: 'Priya Kumar', total: 580, status: 'PENDING', deliveryDate: '2026-02-05' },
                { id: 'WF12346', customer: 'Raj Sharma', total: 1200, status: 'CONFIRMED', deliveryDate: '2026-02-03' },
                { id: 'WF12347', customer: 'Anita Devi', total: 850, status: 'PROCESSING', deliveryDate: '2026-02-04' },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { label: 'Orders Today', value: stats.ordersToday, icon: ShoppingBag, color: 'from-blue-500 to-blue-600' },
        { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'from-green-500 to-green-600' },
        { label: 'Pending Orders', value: stats.pendingOrders, icon: Package, color: 'from-yellow-500 to-orange-500' },
        { label: 'Upcoming Deliveries', value: stats.upcomingDeliveries, icon: Calendar, color: 'from-purple-500 to-pink-500' },
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return 'bg-yellow-100 text-yellow-800';
            case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
            case 'PROCESSING': return 'bg-purple-100 text-purple-800';
            case 'DELIVERED': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-8 px-4">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-white font-serif mb-2">
                            👑 Owner Dashboard
                        </h1>
                        <p className="text-slate-300">
                            Welcome back! Here's your business overview.
                        </p>
                    </div>

                    {/* Stats Grid */}
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-400"></div>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                {statCards.map((stat, index) => (
                                    <div
                                        key={index}
                                        className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all"
                                    >
                                        <div className="flex items-center justify-between mb-4">
                                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                                <stat.icon className="text-white" size={24} />
                                            </div>
                                            <TrendingUp className="text-green-400" size={20} />
                                        </div>
                                        <p className="text-slate-300 text-sm">{stat.label}</p>
                                        <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Quick Links */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <Link
                                    to="/owner/products"
                                    className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all flex items-center space-x-4"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center">
                                        <Package className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-semibold text-lg">Manage Products</h3>
                                        <p className="text-slate-300 text-sm">Add, edit, or disable products</p>
                                    </div>
                                </Link>

                                <Link
                                    to="/owner/orders"
                                    className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all flex items-center space-x-4"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
                                        <ShoppingBag className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-semibold text-lg">Manage Orders</h3>
                                        <p className="text-slate-300 text-sm">View and update order status</p>
                                    </div>
                                </Link>
                            </div>

                            {/* Recent Orders */}
                            <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 overflow-hidden">
                                <div className="p-6 border-b border-white/10">
                                    <h2 className="text-xl font-bold text-white font-serif">
                                        Recent Orders
                                    </h2>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-white/5">
                                            <tr>
                                                <th className="text-left py-4 px-6 text-slate-300 font-medium">Order ID</th>
                                                <th className="text-left py-4 px-6 text-slate-300 font-medium">Customer</th>
                                                <th className="text-center py-4 px-6 text-slate-300 font-medium">Total</th>
                                                <th className="text-center py-4 px-6 text-slate-300 font-medium">Delivery</th>
                                                <th className="text-center py-4 px-6 text-slate-300 font-medium">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentOrders.map((order) => (
                                                <tr key={order.id} className="border-b border-white/10 hover:bg-white/5">
                                                    <td className="py-4 px-6 text-white font-mono">{order.id}</td>
                                                    <td className="py-4 px-6 text-white">{order.customer}</td>
                                                    <td className="py-4 px-6 text-center text-white font-semibold">₹{order.total}</td>
                                                    <td className="py-4 px-6 text-center text-slate-300">{order.deliveryDate}</td>
                                                    <td className="py-4 px-6 text-center">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
};

export default OwnerDashboard;
