// ManageProducts.jsx - Page for shop owner to manage products
// Written by: Junior Developer
// This page lets the owner add, edit, delete and enable/disable products

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Link as LinkIcon, X, RefreshCw } from 'lucide-react';
import { productApi } from '../services/api';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

// These are the flower categories available in our shop
// Each category has an id and a display name
const CATEGORIES = [
    { id: 'rosemalai', name: 'RoseMalai 🌸' },
    { id: 'tuberose-malai', name: 'Tuberose Malai' },
    { id: 'kai-chendu', name: 'Kai Chendu' },
    { id: 'kondai-thundu', name: 'Kondai Thundu' },
    { id: 'kondai-thundu-stone', name: 'Kondai Thundu (Stone Model)' },
];

// Main ManageProducts Component
function ManageProducts() {
    // State to store all products from database
    const [products, setProducts] = useState([]);

    // State to check if page is loading
    const [loading, setLoading] = useState(true);

    // State to show/hide the add/edit modal popup
    const [showModal, setShowModal] = useState(false);

    // State to store which product we are editing (null if adding new)
    const [editingProduct, setEditingProduct] = useState(null);

    // State for the form inputs
    const [formData, setFormData] = useState({
        category: 'rosemalai',
        price: '',
        image: '',
        enabled: true,
    });

    // State to track if we are saving
    const [saving, setSaving] = useState(false);

    // useEffect runs when page loads
    useEffect(function () {
        console.log('ManageProducts page loaded');
        fetchProducts();
    }, []);

    // Function to get all products from backend
    // showToast parameter controls whether to show success message (only on manual refresh)
    async function fetchProducts(showToast = false) {
        console.log('Fetching products from API...');
        setLoading(true);

        try {
            const response = await productApi.getAll();
            console.log('API Response:', response);

            const data = response.data || [];
            console.log('Products received:', data.length);

            setProducts(data);

            // Only show toast on manual refresh
            if (showToast) {
                toast.success('Product list refreshed');
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            toast.error('Failed to load products');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }

    // Function to reset the form to default values
    function resetForm() {
        console.log('Resetting form');
        setFormData({
            category: 'rosemalai',
            price: '',
            image: '',
            enabled: true
        });
        setEditingProduct(null);
    }

    // Function to open modal for adding new product
    function openAddModal() {
        console.log('Opening add product modal');
        resetForm();
        setShowModal(true);
    }

    // Function to open modal for editing existing product
    function openEditModal(product) {
        console.log('Opening edit modal for product:', product);
        setEditingProduct(product);

        // Set form data from the product
        setFormData({
            category: product.category || 'rosemalai',
            price: product.price.toString(),
            image: product.image || '',
            enabled: product.enabled !== false,
        });

        setShowModal(true);
    }

    // Function to close the modal
    function closeModal() {
        console.log('Closing modal');
        setShowModal(false);
    }

    // Function called when form is submitted
    async function handleSubmit(e) {
        // Prevent page refresh
        e.preventDefault();

        console.log('Form submitted with data:', formData);

        // Check if price is entered
        if (!formData.price) {
            toast.error('Price is required');
            return;
        }

        setSaving(true);

        try {
            // Find category info to get the name
            let categoryInfo = null;
            for (let i = 0; i < CATEGORIES.length; i++) {
                if (CATEGORIES[i].id === formData.category) {
                    categoryInfo = CATEGORIES[i];
                    break;
                }
            }

            // Create the product data object
            const productData = {
                name: categoryInfo ? categoryInfo.name : formData.category,
                category: formData.category,
                price: parseFloat(formData.price),
                description: '',
                image: formData.image || '',
                enabled: formData.enabled,
            };

            console.log('Sending product data:', productData);

            // Check if we are editing or adding
            if (editingProduct) {
                // Update existing product
                console.log('Updating product with ID:', editingProduct.id);
                await productApi.update(editingProduct.id, productData);

                // Update the products list
                const updatedProducts = [];
                for (let i = 0; i < products.length; i++) {
                    if (products[i].id === editingProduct.id) {
                        updatedProducts.push({ ...products[i], ...productData });
                    } else {
                        updatedProducts.push(products[i]);
                    }
                }
                setProducts(updatedProducts);

                toast.success('Product updated successfully');
            } else {
                // Add new product
                console.log('Creating new product');
                const response = await productApi.create(productData);
                const newProduct = response.data;
                console.log('New product created:', newProduct);

                // Add to products list
                setProducts([...products, newProduct]);

                toast.success('Product added successfully');
            }

            // Close modal and reset form
            setShowModal(false);
            resetForm();

        } catch (error) {
            console.error('Error saving product:', error);

            // Show error message
            let errorMessage = 'Failed to save product';
            if (error.response && error.response.data && error.response.data.message) {
                errorMessage = error.response.data.message;
            }
            toast.error(errorMessage);
        } finally {
            setSaving(false);
        }
    }

    // Function to enable or disable a product
    async function handleToggleEnabled(product) {
        console.log('Toggling enabled status for product:', product.id);

        try {
            await productApi.toggleEnabled(product.id);

            // Toggle the enabled status
            const newEnabled = !product.enabled;

            // Update products list
            const updatedProducts = [];
            for (let i = 0; i < products.length; i++) {
                if (products[i].id === product.id) {
                    updatedProducts.push({ ...products[i], enabled: newEnabled });
                } else {
                    updatedProducts.push(products[i]);
                }
            }
            setProducts(updatedProducts);

            // Show message
            if (newEnabled) {
                toast.success('Product enabled');
            } else {
                toast.success('Product disabled');
            }
        } catch (error) {
            console.error('Error toggling product:', error);
            toast.error('Failed to update product');
        }
    }

    // Function to delete a product
    async function handleDelete(product) {
        console.log('Deleting product:', product);

        // Ask for confirmation
        const confirmed = confirm('Are you sure you want to delete "' + product.name + '"?');
        if (!confirmed) {
            console.log('Delete cancelled');
            return;
        }

        try {
            await productApi.delete(product.id);

            // Remove from products list
            const remainingProducts = [];
            for (let i = 0; i < products.length; i++) {
                if (products[i].id !== product.id) {
                    remainingProducts.push(products[i]);
                }
            }
            setProducts(remainingProducts);

            toast.success('Product deleted');
        } catch (error) {
            console.error('Error deleting product:', error);
            toast.error('Failed to delete product');
        }
    }

    // Function to get category name from category id
    function getCategoryName(categoryId) {
        for (let i = 0; i < CATEGORIES.length; i++) {
            if (CATEGORIES[i].id === categoryId) {
                return CATEGORIES[i].name;
            }
        }
        return categoryId;
    }

    // Function to handle form input changes
    function handleInputChange(fieldName, value) {
        console.log('Input changed:', fieldName, '=', value);

        const newFormData = { ...formData };
        newFormData[fieldName] = value;
        setFormData(newFormData);
    }

    // Show loading spinner while fetching
    if (loading) {
        return (
            <>
                <Navbar />
                <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-8 px-4">
                    <div className="flex items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-400"></div>
                    </div>
                </div>
            </>
        );
    }

    // Main page content
    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-8 px-4">
                <div className="max-w-6xl mx-auto">

                    {/* Page Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-amber-400 font-serif mb-2">
                                📦 Manage Products
                            </h1>
                            <p className="text-slate-300">
                                Add, edit, or disable products
                            </p>
                        </div>
                        <div className="flex space-x-2">
                            <button
                                onClick={function () { fetchProducts(true); }}
                                className="p-3 bg-white/10 text-slate-300 rounded-xl hover:bg-white/20 transition-all border border-white/10"
                                title="Refresh List"
                            >
                                <RefreshCw size={20} />
                            </button>
                            <button
                                onClick={openAddModal}
                                className="flex items-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-amber-600 hover:to-amber-700 transition-all shadow-lg"
                            >
                                <Plus size={20} className="mr-2" />
                                Add Product
                            </button>
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map(function (product) {
                            return (
                                <div
                                    key={product.id}
                                    className={'bg-white/10 backdrop-blur-md rounded-xl border border-white/20 overflow-hidden ' + (product.enabled ? '' : 'opacity-60')}
                                >
                                    {/* Product Image */}
                                    <div className="h-40 bg-gradient-to-br from-amber-500/30 to-slate-500/30 flex items-center justify-center">
                                        {product.image ? (
                                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-5xl">🌸</span>
                                        )}
                                    </div>

                                    {/* Product Details */}
                                    <div className="p-4">
                                        <div className="flex items-start justify-between mb-2">
                                            <h3 className="text-lg font-semibold text-white">{product.name}</h3>
                                            <span className="text-lg font-bold text-amber-400">₹{product.price}</span>
                                        </div>
                                        <p className="text-slate-400 text-xs mb-2">{getCategoryName(product.category)}</p>
                                        <p className="text-slate-300 text-sm mb-4 line-clamp-2">{product.description}</p>

                                        {/* Action Buttons */}
                                        <div className="flex items-center justify-between">
                                            {/* Enable/Disable Toggle */}
                                            <button
                                                onClick={function () { handleToggleEnabled(product); }}
                                                className={product.enabled ? 'flex items-center text-green-400' : 'flex items-center text-gray-400'}
                                            >
                                                {product.enabled ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                                                <span className="ml-1 text-sm">{product.enabled ? 'Active' : 'Disabled'}</span>
                                            </button>

                                            {/* Edit and Delete Buttons */}
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={function () { openEditModal(product); }}
                                                    className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={function () { handleDelete(product); }}
                                                    className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Empty State */}
                    {products.length === 0 && (
                        <div className="text-center py-16">
                            <span className="text-6xl mb-4 block">📦</span>
                            <h3 className="text-2xl font-semibold text-white mb-2">No Products Yet</h3>
                            <p className="text-slate-300">Click "Add Product" to add your first product!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Product Modal Popup */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">

                        {/* Modal Header */}
                        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-800 font-serif">
                                {editingProduct ? 'Edit Product' : 'Add New Product'}
                            </h2>
                            <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                                <X size={24} />
                            </button>
                        </div>

                        {/* Modal Form */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">

                            {/* Category Dropdown */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                                <select
                                    value={formData.category}
                                    onChange={function (e) { handleInputChange('category', e.target.value); }}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none"
                                >
                                    {CATEGORIES.map(function (cat) {
                                        return (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        );
                                    })}
                                </select>
                            </div>

                            {/* Price Input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
                                <input
                                    type="number"
                                    value={formData.price}
                                    onChange={function (e) { handleInputChange('price', e.target.value); }}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none"
                                    placeholder="Enter price"
                                />
                            </div>

                            {/* Image URL Input */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <LinkIcon size={14} className="inline mr-1" />
                                    Image URL
                                </label>
                                <input
                                    type="text"
                                    value={formData.image}
                                    onChange={function (e) { handleInputChange('image', e.target.value); }}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none"
                                    placeholder="Paste image URL here"
                                />
                                {/* Image Preview */}
                                {formData.image && (
                                    <div className="mt-2 relative">
                                        <img
                                            src={formData.image}
                                            alt="Preview"
                                            className="w-full h-32 object-cover rounded-lg border border-gray-200"
                                            onError={function (e) { e.target.style.display = 'none'; }}
                                        />
                                        <button
                                            type="button"
                                            onClick={function () { handleInputChange('image', ''); }}
                                            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Enabled Checkbox */}
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="enabled"
                                    checked={formData.enabled}
                                    onChange={function (e) { handleInputChange('enabled', e.target.checked); }}
                                    className="w-4 h-4 text-amber-500 rounded focus:ring-amber-400"
                                />
                                <label htmlFor="enabled" className="ml-2 text-gray-700">Product is active</label>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-white py-3 rounded-xl font-semibold hover:from-amber-600 hover:to-amber-700 transition-all disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : (editingProduct ? 'Update Product' : 'Add Product')}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

// Export the component
export default ManageProducts;
