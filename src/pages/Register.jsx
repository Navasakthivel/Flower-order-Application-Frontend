// Register.jsx - Customer registration page
// Written by: Junior Developer
// This page lets new customers create an account

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Mail, Phone, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// Main Register Component
function Register() {
    // State for form fields - using individual states instead of object
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // State to show/hide password fields
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // State for loading spinner
    const [loading, setLoading] = useState(false);

    // Get register function from auth context
    const { register } = useAuth();

    // Get navigate function
    const navigate = useNavigate();

    console.log('Register page loaded');

    // Function to handle form submit
    async function handleSubmit(e) {
        // Prevent page refresh
        e.preventDefault();
        console.log('Registration form submitted');

        // Validation - check if all required fields are filled
        if (!name || !phone || !email || !password) {
            toast.error('Please fill in all required fields');
            return;
        }

        // Check if passwords match
        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        // Check password length
        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        console.log('Attempting registration with:', { name, phone, email });

        try {
            // Call register function from auth context
            await register({
                name: name,
                phone: phone,
                email: email,
                password: password,
            });

            console.log('Registration successful!');
            toast.success('Registration successful! Please login.');
            navigate('/login');
        } catch (error) {
            console.error('Registration failed:', error);

            // Show error message
            let errorMessage = 'Registration failed';
            if (error.response && error.response.data && error.response.data.message) {
                errorMessage = error.response.data.message;
            }
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    }

    // Render the page
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-gray-50 to-amber-50 py-12 px-4">
            <div className="max-w-md w-full">

                {/* Decorative flowers */}
                <div className="absolute top-10 left-10 text-6xl opacity-20">🌸</div>
                <div className="absolute bottom-10 right-10 text-6xl opacity-20">💐</div>

                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-slate-200">

                    {/* Header */}
                    <div className="text-center mb-8">
                        <span className="text-5xl">💒</span>
                        <h1 className="mt-4 text-3xl font-bold text-slate-800 font-serif">
                            Create Account
                        </h1>
                        <p className="mt-2 text-slate-600">
                            Join SRI UCHIMAKALI VILAS family
                        </p>
                    </div>

                    {/* Registration Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Name Input */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Full Name *
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={function (e) { setName(e.target.value); }}
                                    className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all bg-white/50"
                                    placeholder="Enter your full name"
                                />
                            </div>
                        </div>

                        {/* Phone Input */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Phone Number *
                            </label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={function (e) { setPhone(e.target.value); }}
                                    className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all bg-white/50"
                                    placeholder="Enter your phone number"
                                />
                            </div>
                        </div>

                        {/* Email Input */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Email Address *
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={function (e) { setEmail(e.target.value); }}
                                    className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all bg-white/50"
                                    placeholder="Enter your email"
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Password *
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={function (e) { setPassword(e.target.value); }}
                                    className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all bg-white/50"
                                    placeholder="Create a password"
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

                        {/* Confirm Password Input */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Confirm Password *
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={function (e) { setConfirmPassword(e.target.value); }}
                                    className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all bg-white/50"
                                    placeholder="Confirm your password"
                                />
                                <button
                                    type="button"
                                    onClick={function () { setShowConfirmPassword(!showConfirmPassword); }}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-slate-700 to-slate-800 text-white py-3 rounded-xl font-semibold hover:from-slate-800 hover:to-slate-900 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></span>
                                    Creating Account...
                                </span>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    {/* Login Link */}
                    <p className="mt-6 text-center text-slate-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-amber-600 hover:text-amber-700 underline">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

// Export the component
export default Register;
