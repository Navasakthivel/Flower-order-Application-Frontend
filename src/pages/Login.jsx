// Login.jsx - Customer login page
// Written by: Junior Developer
// This page lets customers sign in to their account

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

// Get API URL from environment or use default
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Main Login Component
function Login() {
    // State for login form
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // State to show/hide password
    const [showPassword, setShowPassword] = useState(false);

    // State for loading spinner
    const [loading, setLoading] = useState(false);

    // State to show forgot password form
    const [showForgotPassword, setShowForgotPassword] = useState(false);

    // Password reset states
    const [resetStep, setResetStep] = useState(1); // 1 = verify identity, 2 = set new password
    const [resetEmail, setResetEmail] = useState('');
    const [resetName, setResetName] = useState('');
    const [resetPhone, setResetPhone] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [resetLoading, setResetLoading] = useState(false);

    // Get login function and auth state from auth context
    const { login, isAuthenticated, isOwner, loading: authLoading } = useAuth();

    // Get navigate function for redirecting
    const navigate = useNavigate();

    // Redirect authenticated users away from login page
    useEffect(() => {
        if (!authLoading && isAuthenticated) {
            // User is already logged in, redirect them
            if (isOwner()) {
                navigate('/owner/orders', { replace: true });
            } else {
                navigate('/products', { replace: true });
            }
        }
    }, [isAuthenticated, isOwner, authLoading, navigate]);

    // Simple useEffect for initial log
    useEffect(function () {
        console.log('Login page loaded');
    }, []);

    // SECRET OWNER ACCESS: Check if email and password are both "owner" and redirect
    useEffect(function () {
        if (email.toLowerCase() === 'owner' && password === 'owner') {
            console.log('Owner credentials detected, redirecting to owner login');
            navigate('/owner-login');
        }
    }, [email, password, navigate]);

    // Function to handle form submit
    async function handleSubmit(e) {
        // Prevent page refresh
        e.preventDefault();
        console.log('Login form submitted');

        // Check if email and password are entered
        if (!email || !password) {
            toast.error('Please fill in all fields');
            return;
        }

        setLoading(true);

        try {
            console.log('Attempting login with email:', email);

            // Call login function from auth context
            const user = await login(email, password);
            console.log('Login successful!', user);

            toast.success('Welcome back, ' + user.name + '!');

            // Check if user is owner - they should use owner login
            if (user.role === 'OWNER') {
                toast.error('Please use Owner Login portal');
                return;
            }

            // Redirect to products page
            navigate('/products');

        } catch (error) {
            console.error('Login failed:', error);

            // Show error message
            let errorMessage = 'Invalid credentials';
            if (error.response && error.response.data && error.response.data.message) {
                errorMessage = error.response.data.message;
            }
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    }

    // Function to verify identity for password reset
    async function handleVerifyIdentity(e) {
        e.preventDefault();
        console.log('Verifying identity for password reset');

        // Check if all fields are filled
        if (!resetEmail || !resetName || !resetPhone) {
            toast.error('Please fill in all fields');
            return;
        }

        setResetLoading(true);

        try {
            console.log('Sending verification request');

            // Call API to verify identity
            const response = await axios.post(API_URL + '/auth/verify-identity', {
                email: resetEmail,
                name: resetName,
                phone: resetPhone,
            });

            console.log('Verification response:', response.data);

            if (response.data.verified) {
                toast.success('Identity verified! Set your new password.');
                setResetStep(2);
            } else {
                toast.error('Information does not match our records');
            }
        } catch (error) {
            console.error('Verification failed:', error);

            let errorMessage = 'Verification failed. Please check your details.';
            if (error.response && error.response.data && error.response.data.message) {
                errorMessage = error.response.data.message;
            }
            toast.error(errorMessage);
        } finally {
            setResetLoading(false);
        }
    }

    // Function to reset password
    async function handleResetPassword(e) {
        e.preventDefault();
        console.log('Resetting password');

        // Check if passwords are filled
        if (!newPassword || !confirmPassword) {
            toast.error('Please fill in all password fields');
            return;
        }

        // Check password length
        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        // Check if passwords match
        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setResetLoading(true);

        try {
            console.log('Sending password reset request');

            // Call API to reset password
            await axios.patch(API_URL + '/auth/reset-password', {
                email: resetEmail,
                name: resetName,
                phone: resetPhone,
                newPassword: newPassword,
            });

            toast.success('Password reset successfully! Please login with your new password.');
            handleBackToLogin();
        } catch (error) {
            console.error('Password reset failed:', error);

            let errorMessage = 'Password reset failed. Please try again.';
            if (error.response && error.response.data && error.response.data.message) {
                errorMessage = error.response.data.message;
            }
            toast.error(errorMessage);
        } finally {
            setResetLoading(false);
        }
    }

    // Function to go back to login form
    function handleBackToLogin() {
        console.log('Going back to login');
        setShowForgotPassword(false);
        setResetStep(1);
        setResetEmail('');
        setResetName('');
        setResetPhone('');
        setNewPassword('');
        setConfirmPassword('');
    }

    // Render the page
    // Show loading while auth state is being determined
    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-gray-50 to-amber-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-700"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-gray-50 to-amber-50 py-12 px-4">
            <div className="max-w-md w-full">

                {/* Decorative flowers */}
                <div className="absolute top-10 left-10 text-6xl opacity-20">💐</div>
                <div className="absolute bottom-10 right-10 text-6xl opacity-20">�</div>

                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-slate-200">

                    {/* Header with logo */}
                    <div className="text-center mb-8">
                        <span className="text-5xl select-none inline-block">
                            💐
                        </span>
                        <h1 className="mt-4 text-3xl font-bold text-slate-800 font-serif">
                            Welcome Back
                        </h1>
                        <p className="mt-2 text-slate-600">
                            Sign in to SRI UCHIMAKALI VILAS
                        </p>
                    </div>

                    {/* Show forgot password form or login form */}
                    {showForgotPassword ? (
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold text-slate-800 font-serif text-center">
                                Reset Password
                            </h2>

                            {/* Step 1: Verify Identity */}
                            {resetStep === 1 && (
                                <>
                                    <p className="text-slate-600 text-sm text-center">
                                        Enter your account details to verify your identity
                                    </p>
                                    <form onSubmit={handleVerifyIdentity} className="space-y-4">
                                        {/* Email Input */}
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type="email"
                                                value={resetEmail}
                                                onChange={function (e) { setResetEmail(e.target.value); }}
                                                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none transition-all bg-white/50"
                                                placeholder="Enter your email"
                                            />
                                        </div>

                                        {/* Name Input */}
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type="text"
                                                value={resetName}
                                                onChange={function (e) { setResetName(e.target.value); }}
                                                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none transition-all bg-white/50"
                                                placeholder="Enter your full name"
                                            />
                                        </div>

                                        {/* Phone Input */}
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type="tel"
                                                value={resetPhone}
                                                onChange={function (e) { setResetPhone(e.target.value); }}
                                                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none transition-all bg-white/50"
                                                placeholder="Enter your phone number"
                                            />
                                        </div>

                                        {/* Verify Button */}
                                        <button
                                            type="submit"
                                            disabled={resetLoading}
                                            className="w-full bg-gradient-to-r from-slate-700 to-slate-800 text-white py-3 rounded-xl font-semibold hover:from-slate-800 hover:to-slate-900 transition-all shadow-lg disabled:opacity-50"
                                        >
                                            {resetLoading ? 'Verifying...' : 'Verify Identity'}
                                        </button>

                                        {/* Back Button */}
                                        <button
                                            type="button"
                                            onClick={handleBackToLogin}
                                            className="w-full text-slate-600 py-2 font-medium hover:text-slate-800"
                                        >
                                            ← Back to Login
                                        </button>
                                    </form>
                                </>
                            )}

                            {/* Step 2: Set New Password */}
                            {resetStep === 2 && (
                                <>
                                    <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                                        <p className="text-green-700 text-sm font-medium">
                                            ✓ Identity verified for {resetEmail}
                                        </p>
                                    </div>
                                    <p className="text-slate-600 text-sm text-center">
                                        Create your new password
                                    </p>
                                    <form onSubmit={handleResetPassword} className="space-y-4">
                                        {/* New Password Input */}
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type={showNewPassword ? 'text' : 'password'}
                                                value={newPassword}
                                                onChange={function (e) { setNewPassword(e.target.value); }}
                                                className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none transition-all bg-white/50"
                                                placeholder="Enter new password"
                                            />
                                            <button
                                                type="button"
                                                onClick={function () { setShowNewPassword(!showNewPassword); }}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            >
                                                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>

                                        {/* Confirm Password Input */}
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                value={confirmPassword}
                                                onChange={function (e) { setConfirmPassword(e.target.value); }}
                                                className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none transition-all bg-white/50"
                                                placeholder="Confirm new password"
                                            />
                                            <button
                                                type="button"
                                                onClick={function () { setShowConfirmPassword(!showConfirmPassword); }}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            >
                                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>

                                        {/* Reset Button */}
                                        <button
                                            type="submit"
                                            disabled={resetLoading}
                                            className="w-full bg-gradient-to-r from-slate-700 to-slate-800 text-white py-3 rounded-xl font-semibold hover:from-slate-800 hover:to-slate-900 transition-all shadow-lg disabled:opacity-50"
                                        >
                                            {resetLoading ? 'Resetting...' : 'Reset Password'}
                                        </button>

                                        {/* Back Button */}
                                        <button
                                            type="button"
                                            onClick={handleBackToLogin}
                                            className="w-full text-slate-600 py-2 font-medium hover:text-slate-800"
                                        >
                                            ← Back to Login
                                        </button>
                                    </form>
                                </>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Login Form */}
                            <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">

                                {/* Email Input */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={function (e) { setEmail(e.target.value); }}
                                            autoComplete="new-email"
                                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all bg-white/50"
                                            placeholder="Enter your email"
                                        />
                                    </div>
                                </div>

                                {/* Password Input */}
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="block text-sm font-medium text-slate-700">
                                            Password
                                        </label>
                                        <button
                                            type="button"
                                            onClick={function () { setShowForgotPassword(true); }}
                                            className="text-sm text-amber-600 hover:text-amber-700 font-medium"
                                        >
                                            Forgot Password?
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={password}
                                            onChange={function (e) { setPassword(e.target.value); }}
                                            autoComplete="new-password"
                                            className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all bg-white/50"
                                            placeholder="Enter your password"
                                        />
                                        <button
                                            type="button"
                                            onClick={function () { setShowPassword(!showPassword); }}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-slate-700 to-slate-800 text-white py-3 rounded-xl font-semibold hover:from-slate-800 hover:to-slate-900 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                                >
                                    {loading ? 'Signing In...' : 'Sign In'}
                                </button>
                            </form>

                            {/* Register Link */}
                            <p className="mt-6 text-center text-slate-600">
                                Don't have an account?{' '}
                                <Link to="/register" className="font-semibold text-amber-600 hover:text-amber-700 underline">
                                    Create Account
                                </Link>
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div >
    );
}

// Export the Login component
export default Login;
