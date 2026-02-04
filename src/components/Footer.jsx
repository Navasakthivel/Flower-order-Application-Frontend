// Footer.jsx - Footer component for customer pages
// Shows shop owner contact details fetched from backend

import { useState, useEffect } from 'react';
import { Phone, User } from 'lucide-react';
import { shopApi } from '../services/api';

function Footer() {
    // State for contact details
    const [contact, setContact] = useState({
        ownerName: 'Loading...',
        ownerPhone: '',
        shopName: 'SRI UCHIMAKALI VILAS'
    });

    // Fetch contact details on component mount
    useEffect(() => {
        async function fetchContactDetails() {
            try {
                const response = await shopApi.getContactDetails();
                setContact(response.data);
            } catch (error) {
                console.error('Error fetching contact details:', error);
                // Keep default values if API fails
            }
        }

        fetchContactDetails();
    }, []);

    return (
        <footer className="bg-gradient-to-r from-slate-800 to-slate-900 text-white py-6 mt-auto">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Shop Name */}
                    <div className="text-center md:text-left">
                        <h3 className="text-xl font-serif font-bold text-amber-400">
                            💐 {contact.shopName}
                        </h3>
                        <p className="text-slate-400 text-sm mt-1">
                            Your trusted flower shop for all occasions
                        </p>
                    </div>

                    {/* Contact Details */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
                        {/* Owner Name */}
                        <div className="flex items-center gap-2">
                            <div className="bg-amber-500/20 p-2 rounded-full">
                                <User size={18} className="text-amber-400" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400">Owner</p>
                                <p className="font-medium">{contact.ownerName}</p>
                            </div>
                        </div>

                        {/* Phone Number */}
                        {contact.ownerPhone && (
                            <div className="flex items-center gap-2">
                                <div className="bg-green-500/20 p-2 rounded-full">
                                    <Phone size={18} className="text-green-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400">Contact</p>
                                    <a
                                        href={`tel:${contact.ownerPhone}`}
                                        className="font-medium hover:text-amber-400 transition-colors"
                                    >
                                        {contact.ownerPhone}
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Copyright */}
                <div className="mt-6 pt-4 border-t border-slate-700 text-center">
                    <p className="text-slate-500 text-sm">
                        © {new Date().getFullYear()} {contact.shopName}. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
