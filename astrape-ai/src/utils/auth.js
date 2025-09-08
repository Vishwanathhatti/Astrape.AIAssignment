/**
 * Check if the current user is an admin
 * @param {Object} user - The user object from Redux store
 * @returns {boolean} - True if user is admin, false otherwise
 */
export const isAdmin = (user) => {
  return user && user.role === 'admin';
};

/**
 * Check if the current user is authenticated
 * @param {Object} user - The user object from Redux store
 * @returns {boolean} - True if user is authenticated, false otherwise
 */
export const isAuthenticated = (user) => {
  return user && user._id;
};
