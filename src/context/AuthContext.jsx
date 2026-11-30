

import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  updateEmail,
  updatePassword
} from 'firebase/auth';
import { auth } from '../config/firebase';
import toast from 'react-hot-toast';

const AuthContext = createContext();

// Production logging
const logOperation = (operation, status, details = {}) => {
  const log = {
    operation,
    status,
    timestamp: new Date().toISOString(),
    ...details
  };
  console.log(`[AuthContext] ${operation}:`, log);
  return log;
};

const logError = (operation, error, context = {}) => {
  const errorLog = {
    operation,
    error: error.message,
    code: error.code,
    timestamp: new Date().toISOString(),
    ...context
  };
  console.error(`[AuthContext] ERROR in ${operation}:`, errorLog);
  // TODO: Send to error tracking service
  return errorLog;
};

// Input validation
const validateEmail = (email) => {
  if (!email || typeof email !== 'string') {
    throw new Error('Email is required');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error('Invalid email format');
  }

  if (email.length > 254) {
    throw new Error('Email is too long');
  }

  return email.toLowerCase().trim();
};

const validatePassword = (password) => {
  if (!password || typeof password !== 'string') {
    throw new Error('Password is required');
  }

  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }

  if (password.length > 128) {
    throw new Error('Password is too long');
  }

  return password;
};

const validateDisplayName = (displayName) => {
  if (!displayName || typeof displayName !== 'string') {
    throw new Error('Display name is required');
  }

  const trimmed = displayName.trim();

  if (trimmed.length < 2) {
    throw new Error('Display name must be at least 2 characters long');
  }

  if (trimmed.length > 50) {
    throw new Error('Display name must be less than 50 characters');
  }

  return trimmed;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(undefined); // undefined = loading, null = not logged in
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const signup = async (email, password, displayName) => {
    const operationId = `signup-${Date.now()}`;
    
    try {
      logOperation('Signup', 'started', { operationId, email });

      // Validate inputs
      const validEmail = validateEmail(email);
      const validPassword = validatePassword(password);
      const validDisplayName = validateDisplayName(displayName);

      setError(null);

      const userCredential = await createUserWithEmailAndPassword(auth, validEmail, validPassword);
      
      await updateProfile(userCredential.user, { displayName: validDisplayName });
      
      // Update local state with display name
      setCurrentUser({ 
        ...userCredential.user, 
        displayName: validDisplayName 
      });

      logOperation('Signup', 'success', { 
        operationId, 
        userId: userCredential.user.uid,
        email: validEmail 
      });

      toast.success('Account created successfully!');
      return userCredential;
    } catch (error) {
      logError('Signup', error, { operationId, email });
      
      let errorMessage = 'Failed to create account';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Email is already registered';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    }
  };

  const login = async (email, password) => {
    const operationId = `login-${Date.now()}`;
    
    try {
      logOperation('Login', 'started', { operationId, email });

      // Validate inputs
      const validEmail = validateEmail(email);
      const validPassword = validatePassword(password);

      setError(null);

      const userCredential = await signInWithEmailAndPassword(auth, validEmail, validPassword);

      logOperation('Login', 'success', { 
        operationId, 
        userId: userCredential.user.uid,
        email: validEmail 
      });

      toast.success('Logged in successfully!');
      return userCredential;
    } catch (error) {
      logError('Login', error, { operationId, email });
      
      let errorMessage = 'Failed to log in';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    }
  };

  const logout = async () => {
    const operationId = `logout-${Date.now()}`;
    
    try {
      logOperation('Logout', 'started', { operationId });

      setError(null);

      await signOut(auth);

      logOperation('Logout', 'success', { operationId });
      toast.success('Logged out successfully!');
    } catch (error) {
      logError('Logout', error, { operationId });
      
      const errorMessage = 'Failed to log out';
      setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    }
  };

  const resetPassword = async (email) => {
    const operationId = `reset-password-${Date.now()}`;
    
    try {
      logOperation('ResetPassword', 'started', { operationId, email });

      const validEmail = validateEmail(email);
      setError(null);

      await sendPasswordResetEmail(auth, validEmail);

      logOperation('ResetPassword', 'success', { operationId, email: validEmail });
      toast.success('Password reset email sent!');
    } catch (error) {
      logError('ResetPassword', error, { operationId, email });
      
      let errorMessage = 'Failed to send reset email';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    }
  };

  const updateUserEmail = async (newEmail) => {
    const operationId = `update-email-${Date.now()}`;
    
    try {
      logOperation('UpdateEmail', 'started', { operationId });

      if (!currentUser) {
        throw new Error('No user logged in');
      }

      const validEmail = validateEmail(newEmail);
      setError(null);

      await updateEmail(currentUser, validEmail);

      logOperation('UpdateEmail', 'success', { operationId });
      toast.success('Email updated successfully!');
    } catch (error) {
      logError('UpdateEmail', error, { operationId });
      
      let errorMessage = 'Failed to update email';
      
      if (error.code === 'auth/requires-recent-login') {
        errorMessage = 'Please log in again to update your email';
      } else if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Email is already in use';
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    }
  };

  const updateUserPassword = async (newPassword) => {
    const operationId = `update-password-${Date.now()}`;
    
    try {
      logOperation('UpdatePassword', 'started', { operationId });

      if (!currentUser) {
        throw new Error('No user logged in');
      }

      const validPassword = validatePassword(newPassword);
      setError(null);

      await updatePassword(currentUser, validPassword);

      logOperation('UpdatePassword', 'success', { operationId });
      toast.success('Password updated successfully!');
    } catch (error) {
      logError('UpdatePassword', error, { operationId });
      
      let errorMessage = 'Failed to update password';
      
      if (error.code === 'auth/requires-recent-login') {
        errorMessage = 'Please log in again to update your password';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak';
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    }
  };

  useEffect(() => {
    logOperation('AuthStateListener', 'setup');

    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        try {
          if (user) {
            logOperation('AuthStateChanged', 'user_logged_in', { 
              userId: user.uid,
              email: user.email 
            });
            setCurrentUser(user);
          } else {
            logOperation('AuthStateChanged', 'user_logged_out');
            setCurrentUser(null);
          }
          setLoading(false);
          setError(null);
        } catch (error) {
          logError('AuthStateChanged', error);
          setCurrentUser(null);
          setLoading(false);
        }
      },
      (error) => {
        logError('AuthStateListener', error);
        setCurrentUser(null);
        setLoading(false);
        setError('Authentication error occurred');
      }
    );

    return () => {
      unsubscribe();
      logOperation('AuthStateListener', 'cleanup');
    };
  }, []);

  const value = {
    currentUser,
    loading,
    error,
    signup,
    login,
    logout,
    resetPassword,
    updateUserEmail,
    updateUserPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};