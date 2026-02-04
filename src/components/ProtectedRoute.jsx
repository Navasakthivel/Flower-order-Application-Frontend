import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireOwner = false }) => {
    const { isAuthenticated, isOwner, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-pink-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-600"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requireOwner && !isOwner()) {
        return <Navigate to="/products" replace />;
    }

    // Prevent Owner from accessing Customer routes
    if (!requireOwner && isOwner()) {
        return <Navigate to="/owner/orders" replace />;
    }

    return children;
};

export default ProtectedRoute;
