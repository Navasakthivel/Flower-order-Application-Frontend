// Products.jsx - This page shows all the flower products to customers
// Written by: Junior Developer
// This is the main products page where customers can browse and add items to cart

import { useState, useEffect } from 'react';
import { ShoppingCart, X, RefreshCw } from 'lucide-react';
import { productApi } from '../services/api';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

// These are the 5 flower categories we sell
// Each category has an id, name, emoji icon, and color for styling
const CATEGORIES = [
    { id: 'rosemalai', name: 'RoseMalai 🌸', emoji: '🌹', color: 'from-amber-500 to-amber-600' },
    { id: 'tuberose-malai', name: 'Tuberose Malai', emoji: '🤍', color: 'from-slate-600 to-slate-700' },
    { id: 'kai-chendu', name: 'Kai Chendu', emoji: '💐', color: 'from-amber-600 to-amber-700' },
    { id: 'kondai-thundu', name: 'Kondai Thundu', emoji: '🌺', color: 'from-slate-700 to-slate-800' },
    { id: 'kondai-thundu-stone', name: 'Kondai Thundu (Stone Model)', emoji: '💎', color: 'from-amber-700 to-amber-800' },
];

// These are the occasions when people buy flowers
// Like marriage, haldi ceremony, engagement, reception
const OCCASIONS = [
    { id: 'marriage', name: 'Marriage', emoji: '💒' },
    { id: 'haldi', name: 'Haldi', emoji: '🌼' },
    { id: 'engagement', name: 'Engagement', emoji: '💍' },
    { id: 'reception', name: 'Reception', emoji: '🎉' },
];

// Main Products Component
function Products() {
    // State to store all products from database
    const [products, setProducts] = useState([]);

    // State to check if page is loading
    const [loading, setLoading] = useState(true);

    // Get the addToCart function from cart context
    const { addToCart } = useCart();

    // State for occasion popup modal
    const [showOccasionModal, setShowOccasionModal] = useState(false);

    // State to store which product user clicked
    const [selectedProduct, setSelectedProduct] = useState(null);

    // useEffect runs when page loads for the first time
    useEffect(function () {
        console.log('Products page loaded, fetching products...');
        fetchProducts();
    }, []);

    // Function to get products from backend API
    // showToast parameter controls whether to show success message (only on manual refresh)
    async function fetchProducts(showToast = false) {
        console.log('Starting to fetch products from API...');
        setLoading(true);

        try {
            // Call the API to get products
            const response = await productApi.getAll();
            console.log('API response:', response);

            // Get the data from response, if no data then use empty array
            const allProducts = response.data || [];
            console.log('Total products received:', allProducts.length);

            // Filter to only show enabled products
            const enabledProducts = [];
            for (let i = 0; i < allProducts.length; i++) {
                const product = allProducts[i];
                if (product.enabled !== false) {
                    enabledProducts.push(product);
                }
            }
            console.log('Enabled products:', enabledProducts.length);

            // Save products to state
            setProducts(enabledProducts);

            // Only show toast on manual refresh
            if (showToast) {
                toast.success('Products refreshed!');
            }

        } catch (error) {
            // If there's an error, show it in console and show error message
            console.error('Error fetching products:', error);
            toast.error('Failed to load products');
            setProducts([]);
        } finally {
            // Set loading to false when done
            setLoading(false);
            console.log('Finished loading products');
        }
    }

    // Function to get products for a specific category
    function getProductsByCategory(categoryId) {
        console.log('Getting products for category:', categoryId);

        const filteredProducts = [];
        for (let i = 0; i < products.length; i++) {
            const product = products[i];
            if (product.category === categoryId) {
                filteredProducts.push(product);
            }
        }

        console.log('Found', filteredProducts.length, 'products in category', categoryId);
        return filteredProducts;
    }

    // Function called when user clicks Add button on a product
    function handleAddClick(product) {
        console.log('User clicked add button for product:', product);
        setSelectedProduct(product);
        setShowOccasionModal(true);
    }

    // Function called when user selects an occasion from the popup
    function handleSelectOccasion(occasion) {
        console.log('User selected occasion:', occasion);

        if (selectedProduct) {
            // Find the category info for this product
            let categoryInfo = null;
            for (let i = 0; i < CATEGORIES.length; i++) {
                if (CATEGORIES[i].id === selectedProduct.category) {
                    categoryInfo = CATEGORIES[i];
                    break;
                }
            }

            // Get category name
            let categoryName = selectedProduct.category;
            if (categoryInfo) {
                categoryName = categoryInfo.name;
            }

            // Create the cart item
            const cartItem = {
                ...selectedProduct,
                name: categoryName,
                occasion: occasion.id,
                occasionName: occasion.name
            };

            // Add to cart with quantity 1
            addToCart(cartItem, 1);

            // Show success message
            toast.success('Added to cart for ' + occasion.name + '!');
        }

        // Close the modal
        setShowOccasionModal(false);
        setSelectedProduct(null);
    }

    // Function to close the occasion modal
    function closeModal() {
        setShowOccasionModal(false);
        setSelectedProduct(null);
    }

    // Show loading spinner while fetching products
    if (loading) {
        return (
            <>
                <Navbar />
                <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-gray-50">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-700"></div>
                </div>
            </>
        );
    }

    // Main page content
    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-amber-50 py-8 px-4">
                <div className="max-w-7xl mx-auto">

                    {/* Page Header - Shop Name and Tagline */}
                    <div className="text-center mb-12 relative">
                        <h1 className="text-4xl font-bold text-slate-800 font-serif mb-4">
                            🌸 SRI UCHIMAKALI VILAS
                        </h1>
                        <p className="text-slate-600 text-lg">
                            Premium Wedding Flowers for Your Special Day
                        </p>
                        <button
                            onClick={function () { fetchProducts(true); }}
                            className="absolute top-0 right-0 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                            title="Refresh Products"
                        >
                            <RefreshCw size={20} />
                        </button>
                    </div>

                    {/* Category Navigation Buttons */}
                    <div className="flex flex-wrap justify-center gap-3 mb-12">
                        {CATEGORIES.map(function (category) {
                            return (
                                <a
                                    key={category.id}
                                    href={'#' + category.id}
                                    className={'px-4 py-2 rounded-full bg-gradient-to-r ' + category.color + ' text-white text-sm font-medium hover:opacity-90 transition-all shadow-md hover:shadow-lg'}
                                >
                                    {category.emoji} {category.name}
                                </a>
                            );
                        })}
                    </div>

                    {/* Products Sections - One for each category */}
                    {CATEGORIES.map(function (category) {
                        // Get products for this category
                        const categoryProducts = getProductsByCategory(category.id);

                        // Skip if no products in this category
                        if (categoryProducts.length === 0) {
                            return null;
                        }

                        return (
                            <section key={category.id} id={category.id} className="mb-16 scroll-mt-24">

                                {/* Category Header */}
                                <div className="flex items-center mb-8">
                                    <div className={'w-12 h-12 rounded-full bg-gradient-to-r ' + category.color + ' flex items-center justify-center text-2xl shadow-lg'}>
                                        {category.emoji}
                                    </div>
                                    <div className="ml-4">
                                        <h2 className="text-2xl font-bold text-slate-800 font-serif">
                                            {category.name}
                                        </h2>
                                        <p className="text-slate-600 text-sm">
                                            {categoryProducts.length} item{categoryProducts.length !== 1 ? 's' : ''} available
                                        </p>
                                    </div>
                                    <div className={'flex-1 h-1 ml-6 rounded-full bg-gradient-to-r ' + category.color + ' opacity-30'}></div>
                                </div>

                                {/* Products Grid */}
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                                    {categoryProducts.map(function (product) {
                                        return (
                                            <div
                                                key={product.id}
                                                className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden border border-slate-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                                            >
                                                {/* Product Image */}
                                                <div className="relative h-36 bg-gradient-to-br from-slate-100 to-gray-100">
                                                    <img
                                                        src={product.image}
                                                        alt="Flower product"
                                                        className="w-full h-full object-cover"
                                                        onError={function (e) {
                                                            e.target.src = 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=400';
                                                        }}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                                                </div>

                                                {/* Product Price and Add Button */}
                                                <div className="p-3">
                                                    <p className="text-xl font-bold text-slate-800 text-center mb-1">
                                                        ₹{product.price}
                                                    </p>
                                                    <p className="text-sm text-slate-500 text-center mb-3">
                                                        (per 1 pcs)
                                                    </p>

                                                    {/* Add to Cart Button */}
                                                    <button
                                                        onClick={function () { handleAddClick(product); }}
                                                        className={'w-full bg-gradient-to-r ' + category.color + ' text-white py-2 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:opacity-90 transition-all duration-300 shadow-md text-sm'}
                                                    >
                                                        <ShoppingCart size={16} />
                                                        <span>Add</span>
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        );
                    })}

                    {/* Empty State - Show when no products */}
                    {products.length === 0 && (
                        <div className="text-center py-16">
                            <span className="text-6xl mb-4 block">🌸</span>
                            <h3 className="text-2xl font-semibold text-slate-800 mb-2">No Products Available</h3>
                            <p className="text-slate-600">Check back soon for fresh flower arrivals!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Occasion Selection Modal Popup */}
            {showOccasionModal && selectedProduct && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">

                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-slate-700 to-slate-800 p-4 text-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <span className="text-3xl">🌸</span>
                                    <div>
                                        <h3 className="font-bold text-lg">Select Occasion</h3>
                                        <p className="text-slate-300 text-sm">What's this flower for?</p>
                                    </div>
                                </div>
                                <button
                                    onClick={closeModal}
                                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Selected Product Preview */}
                        <div className="p-4 bg-slate-50 border-b border-slate-200">
                            <div className="flex items-center space-x-3">
                                <img
                                    src={selectedProduct.image}
                                    alt="Selected product"
                                    className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow"
                                />
                                <div>
                                    <p className="font-semibold text-slate-800">
                                        {(() => {
                                            // Find category name for selected product
                                            for (let i = 0; i < CATEGORIES.length; i++) {
                                                if (CATEGORIES[i].id === selectedProduct.category) {
                                                    return CATEGORIES[i].name;
                                                }
                                            }
                                            return selectedProduct.category;
                                        })()}
                                    </p>
                                    <p className="text-amber-600 font-bold">₹{selectedProduct.price}</p>
                                </div>
                            </div>
                        </div>

                        {/* Occasion Options - 4 buttons */}
                        <div className="p-4 grid grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto">
                            {OCCASIONS.map(function (occasion) {
                                return (
                                    <button
                                        key={occasion.id}
                                        onClick={function () { handleSelectOccasion(occasion); }}
                                        className="flex items-center space-x-3 p-4 bg-gradient-to-br from-slate-50 to-gray-50 border-2 border-slate-200 rounded-xl hover:border-amber-400 hover:shadow-md transition-all duration-200 group"
                                    >
                                        <span className="text-2xl group-hover:scale-110 transition-transform">{occasion.emoji}</span>
                                        <span className="font-medium text-slate-700 text-sm">{occasion.name}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Cancel Button */}
                        <div className="p-4 bg-gray-50 border-t">
                            <button
                                onClick={closeModal}
                                className="w-full py-2 text-gray-500 hover:text-gray-700 font-medium transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer with owner contact details */}
            <Footer />
        </>
    );
}

// Export the Products component so other files can use it
export default Products;
