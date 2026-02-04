// Navbar.jsx - Navigation bar component
// Written by: Junior Developer
// This component shows the navigation menu at the top of every page

import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu, X, Package, ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import logo from '../assets/logo.jpeg';

// Main Navbar Component
function Navbar() {
    // Get auth data from context
    const { user, logout, isAuthenticated, isOwner } = useAuth();

    // Get cart count from context
    const { getCartCount } = useCart();

    // Get navigation functions
    const navigate = useNavigate();
    const location = useLocation();

    // State for mobile menu
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Check if we are on owner pages
    const currentPath = location.pathname;
    const isOwnerPage = currentPath.startsWith('/owner');

    // Variables for secret logo click feature
    // Click logo 3 times within 2 seconds to switch portals
    const clickCount = useRef(0);
    const clickTimer = useRef(null);

    console.log('Navbar loaded');
    console.log('Current path:', currentPath);
    console.log('Is authenticated:', isAuthenticated);

    // Keyboard shortcut: Ctrl + Shift + O to toggle between portals
    useEffect(function () {
        console.log('Setting up keyboard shortcut listener');

        function handleKeyDown(e) {
            // Check if Ctrl + Shift + O is pressed
            if (e.ctrlKey && e.shiftKey && (e.key === 'O' || e.key === 'o')) {
                console.log('Secret keyboard shortcut pressed!');
                e.preventDefault();

                // Toggle between owner and customer portals
                if (isOwnerPage || currentPath === '/owner-login') {
                    logout();
                    navigate('/login');
                } else {
                    navigate('/owner-login');
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        // Cleanup function
        return function () {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [navigate, isOwnerPage, currentPath, logout]);

    // Function to handle logo click
    function handleLogoClick() {
        clickCount.current = clickCount.current + 1;
        console.log('Logo clicked', clickCount.current, 'times');

        // Start timer on first click
        if (clickCount.current === 1) {
            clickTimer.current = setTimeout(function () {
                clickCount.current = 0;
            }, 2000);
        }

        // If clicked 3 times, toggle portals
        if (clickCount.current >= 3) {
            clearTimeout(clickTimer.current);
            clickCount.current = 0;
            console.log('Secret access triggered!');

            if (isOwnerPage || currentPath === '/owner-login') {
                logout();
                navigate('/login');
            } else {
                navigate('/owner-login');
            }
        }
    }

    // Function to handle logout
    function handleLogout() {
        console.log('Logging out');
        logout();
        navigate('/login');
    }

    // Function to close mobile menu
    function closeMobileMenu() {
        setIsMenuOpen(false);
    }

    // Function to toggle mobile menu
    function toggleMobileMenu() {
        setIsMenuOpen(!isMenuOpen);
    }

    // Check if user is owner and on owner pages
    const showOwnerNavbar = isOwner() && isOwnerPage;

    // Owner Navbar (Dark Theme)
    if (showOwnerNavbar) {
        return (
            <nav className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 shadow-lg sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">

                        {/* Logo - click 3 times to go to customer portal */}
                        <div
                            className="flex items-center cursor-pointer select-none"
                            onClick={handleLogoClick}
                        >
                            <img src={logo} alt="SRI UCHIMAKALI VILAS" className="h-10 w-10 rounded-full object-cover border-2 border-amber-500 shadow" />
                            <span className="ml-2 text-lg font-bold text-white font-serif">
                                SRI UCHIMAKALI VILAS
                            </span>
                        </div>

                        {/* Desktop Menu for Owner */}
                        <div className="hidden md:flex items-center space-x-6">
                            {/* Products Link */}
                            <Link
                                to="/owner/products"
                                className={'flex items-center text-slate-300 hover:text-white font-medium transition-colors ' + (currentPath === '/owner/products' ? 'text-white' : '')}
                            >
                                <Package size={18} className="mr-1" />
                                Products
                            </Link>

                            {/* Orders Link */}
                            <Link
                                to="/owner/orders"
                                className={'flex items-center text-slate-300 hover:text-white font-medium transition-colors ' + (currentPath === '/owner/orders' ? 'text-white' : '')}
                            >
                                <ClipboardList size={18} className="mr-1" />
                                Orders
                            </Link>

                            {/* User Info and Logout */}
                            <div className="flex items-center space-x-4 ml-4 pl-4 border-l border-white/20">
                                <span className="text-slate-300 flex items-center">
                                    <User size={18} className="mr-1" />
                                    {user?.name}
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center text-slate-300 hover:text-white transition-colors"
                                    title="Logout"
                                >
                                    <LogOut size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden">
                            <button
                                onClick={toggleMobileMenu}
                                className="text-white"
                            >
                                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile Menu for Owner */}
                    {isMenuOpen && (
                        <div className="md:hidden pb-4 space-y-3">
                            <Link
                                to="/owner/products"
                                className="flex items-center text-slate-300 hover:text-white font-medium py-2"
                                onClick={closeMobileMenu}
                            >
                                <Package size={18} className="mr-2" />
                                Products
                            </Link>
                            <Link
                                to="/owner/orders"
                                className="flex items-center text-slate-300 hover:text-white font-medium py-2"
                                onClick={closeMobileMenu}
                            >
                                <ClipboardList size={18} className="mr-2" />
                                Orders
                            </Link>
                            <button
                                onClick={function () { handleLogout(); closeMobileMenu(); }}
                                className="flex items-center text-slate-300 hover:text-white font-medium py-2 w-full"
                            >
                                <LogOut size={18} className="mr-2" />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </nav>
        );
    }

    // Customer Navbar (Light Theme)
    return (
        <nav className="bg-gradient-to-r from-slate-100 to-gray-100 shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo */}
                    <div
                        className="flex items-center cursor-pointer select-none"
                        onClick={handleLogoClick}
                    >
                        <img src={logo} alt="SRI UCHIMAKALI VILAS" className="h-10 w-10 rounded-full object-cover border-2 border-slate-300 shadow" />
                        <span className="ml-2 text-lg font-bold text-slate-800 font-serif">
                            SRI UCHIMAKALI VILAS
                        </span>
                    </div>

                    {/* Desktop Menu for Customer */}
                    <div className="hidden md:flex items-center space-x-6">
                        {isAuthenticated ? (
                            <>
                                {/* Products Link */}
                                <Link
                                    to="/products"
                                    className="text-slate-700 hover:text-slate-900 font-medium transition-colors"
                                >
                                    Products
                                </Link>

                                {/* Cart Link with Badge */}
                                <Link
                                    to="/cart"
                                    className="relative text-slate-700 hover:text-slate-900 transition-colors"
                                >
                                    <ShoppingCart size={24} />
                                    {getCartCount() > 0 && (
                                        <span className="absolute -top-2 -right-2 bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                            {getCartCount()}
                                        </span>
                                    )}
                                </Link>

                                {/* My Orders Link */}
                                <Link
                                    to="/my-orders"
                                    className="text-slate-700 hover:text-slate-900 font-medium transition-colors"
                                >
                                    My Orders
                                </Link>

                                {/* User Info and Logout */}
                                <div className="flex items-center space-x-4">
                                    <span className="text-slate-700 flex items-center">
                                        <User size={18} className="mr-1" />
                                        {user?.name}
                                    </span>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center text-slate-700 hover:text-slate-900 transition-colors"
                                    >
                                        <LogOut size={18} />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Login Link */}
                                <Link
                                    to="/login"
                                    className="text-slate-700 hover:text-slate-900 font-medium transition-colors"
                                >
                                    Login
                                </Link>

                                {/* Register Button */}
                                <Link
                                    to="/register"
                                    className="bg-slate-700 text-white px-4 py-2 rounded-full hover:bg-slate-800 transition-colors"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <button
                            onClick={toggleMobileMenu}
                            className="text-slate-700"
                        >
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu for Customer */}
                {isMenuOpen && (
                    <div className="md:hidden pb-4 space-y-3">
                        {isAuthenticated ? (
                            <>
                                <Link
                                    to="/products"
                                    className="block text-slate-700 hover:text-slate-900 font-medium py-2"
                                    onClick={closeMobileMenu}
                                >
                                    Products
                                </Link>
                                <Link
                                    to="/cart"
                                    className="block text-slate-700 hover:text-slate-900 font-medium py-2"
                                    onClick={closeMobileMenu}
                                >
                                    Cart ({getCartCount()})
                                </Link>
                                <Link
                                    to="/my-orders"
                                    className="block text-slate-700 hover:text-slate-900 font-medium py-2"
                                    onClick={closeMobileMenu}
                                >
                                    My Orders
                                </Link>
                                <button
                                    onClick={function () { handleLogout(); closeMobileMenu(); }}
                                    className="block text-slate-700 hover:text-slate-900 font-medium py-2 w-full text-left"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="block text-slate-700 hover:text-slate-900 font-medium py-2"
                                    onClick={closeMobileMenu}
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="block text-slate-700 hover:text-slate-900 font-medium py-2"
                                    onClick={closeMobileMenu}
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
}

// Export the component
export default Navbar;
