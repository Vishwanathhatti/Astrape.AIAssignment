import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { isAdmin } from '../utils/auth';

const AdminRedirect = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    // Only redirect if user is authenticated and is an admin
    if (isAuthenticated && user && isAdmin(user)) {
      // Don't redirect if already on admin dashboard
      if (location.pathname !== '/admin') {
        navigate('/admin', { replace: true });
      }
    }
  }, [isAuthenticated, user, location.pathname, navigate]);

  // If user is admin and not on admin page, don't render children
  // (they will be redirected)
  if (isAuthenticated && user && isAdmin(user) && location.pathname !== '/admin') {
    return null;
  }

  return children;
};

export default AdminRedirect;
