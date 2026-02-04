import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Smart redirect component for the root/default route.
 * Redirects authenticated users to their appropriate dashboard,
 * and unauthenticated users to login.
 */
const DefaultRedirect = () => {
    const { isAuthenticated, isOwner, loading } = useAuth();

    // Show loading while auth state is being determined
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-pink-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-600"></div>
            </div>
        );
    }

    // Redirect based on auth state
    if (isAuthenticated) {
        if (isOwner()) {
            return <Navigate to="/owner/orders" replace />;
        }
        return <Navigate to="/products" replace />;
    }

    // Not authenticated, go to login
    return <Navigate to="/login" replace />;
};

export default DefaultRedirect;
