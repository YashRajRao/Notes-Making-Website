// import { useState } from 'react';
// import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
// import { useAuth } from '../../context/AuthContext';
// import toast from 'react-hot-toast';
// import { motion } from 'framer-motion';

// const Login = ({ onToggle }) => {
//   const [formData, setFormData] = useState({
//     email: '',
//     password: '',
//   });
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const { login } = useAuth();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       await login(formData.email, formData.password);
//       toast.success('Welcome back! 🎉');
//     } catch (error) {
//       console.error('Login error:', error);
//       toast.error('Login failed. Please check your credentials.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value,
//     });
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
//       >
//         <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-center">
//           <div className="text-6xl mb-4">📚</div>
//           <h1 className="text-3xl font-bold text-white mb-2">Welcome Back!</h1>
//           <p className="text-blue-100">Sign in to access your notes</p>
//         </div>

//         <form onSubmit={handleSubmit} className="p-8 space-y-6">
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-2">
//               Email Address
//             </label>
//             <div className="relative">
//               <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//               <input
//                 type="email"
//                 name="email"
//                 value={formData.email}
//                 onChange={handleChange}
//                 className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                 placeholder="Enter your email"
//                 required
//               />
//             </div>
//           </div>

//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-2">
//               Password
//             </label>
//             <div className="relative">
//               <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//               <input
//                 type={showPassword ? 'text' : 'password'}
//                 name="password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                 placeholder="Enter your password"
//                 required
//               />
//               <button
//                 type="button"
//                 onClick={() => setShowPassword(!showPassword)}
//                 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
//               >
//                 {showPassword ? <FiEyeOff /> : <FiEye />}
//               </button>
//             </div>
//           </div>

//           <button
//             type="submit"
//             disabled={loading}
//             className={`w-full py-3 rounded-lg font-semibold transition-all ${
//               loading
//                 ? 'bg-gray-300 cursor-not-allowed'
//                 : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transform hover:scale-105'
//             } text-white shadow-lg`}
//           >
//             {loading ? 'Signing In...' : 'Sign In'}
//           </button>

//           <div className="text-center">
//             <span className="text-gray-600">Don't have an account? </span>
//             <button
//               type="button"
//               onClick={onToggle}
//               className="text-blue-600 hover:text-blue-700 font-semibold"
//             >
//               Sign Up
//             </button>
//           </div>
//         </form>
//       </motion.div>
//     </div>
//   );
// };

// export default Login;  
import { useState } from 'react';
import { FiMail, FiLock, FiEye, FiEyeOff, FiBook } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const Login = ({ onToggle }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const { login, resetPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(formData.email, formData.password);
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email.trim()) {
      toast.error('Please enter your email address first');
      return;
    }

    setResetting(true);
    try {
      await resetPassword(formData.email);
    } catch (error) {
      console.error('Password reset error:', error);
    } finally {
      setResetting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-[90%] sm:max-w-md lg:max-w-lg overflow-hidden border border-gray-100"
      >
        {/* Header Section */}
        <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6 sm:p-8 lg:p-10 text-center relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.15) 1px, transparent 0)',
              backgroundSize: '40px 40px'
            }}></div>
          </div>

          {/* Professional Book Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ 
              delay: 0.2, 
              type: 'spring', 
              stiffness: 200,
              damping: 15
            }}
            className="relative inline-block mb-4 sm:mb-5"
          >
            <div className="absolute inset-0 bg-white/20 rounded-full blur-xl"></div>
            <div className="relative bg-white/10 backdrop-blur-sm p-4 sm:p-5 lg:p-6 rounded-2xl sm:rounded-3xl border border-white/20 shadow-2xl">
              <FiBook className="text-white text-4xl sm:text-5xl lg:text-6xl" strokeWidth={1.5} />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 tracking-tight"
          >
            Welcome Back!
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-gray-300 text-sm sm:text-base font-medium"
          >
            Sign in to access your notes
          </motion.p>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 lg:p-10 space-y-5 sm:space-y-6">
          {/* Email Field */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <label className="block text-xs sm:text-sm font-semibold text-gray-800 mb-2 tracking-wide uppercase">
              New Email Address
            </label>
            <div className="relative group">
              <div className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-gray-700 transition-colors duration-200">
                <FiMail className="text-base sm:text-lg" strokeWidth={2} />
              </div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 sm:pl-12 pr-4 py-3 sm:py-3.5 lg:py-4 border-2 border-gray-200 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition-all duration-300 text-gray-900 placeholder-gray-400 text-sm sm:text-base bg-gray-50 hover:bg-white font-medium"
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>
          </motion.div>

          {/* Password Field */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs sm:text-sm font-semibold text-gray-800 tracking-wide uppercase">
                Password
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={loading || resetting}
                className="text-xs sm:text-sm font-semibold text-gray-600 hover:text-gray-900 hover:underline transition-colors disabled:opacity-50"
              >
                {resetting ? 'Sending...' : 'Forgot password?'}
              </button>
            </div>
            <div className="relative group">
              <div className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-gray-700 transition-colors duration-200">
                <FiLock className="text-base sm:text-lg" strokeWidth={2} />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10 sm:pl-12 pr-12 sm:pr-14 py-3 sm:py-3.5 lg:py-4 border-2 border-gray-200 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition-all duration-300 text-gray-900 placeholder-gray-400 text-sm sm:text-base bg-gray-50 hover:bg-white font-medium"
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-all duration-200 p-1.5 rounded-lg hover:bg-gray-100"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <FiEyeOff className="text-lg sm:text-xl" strokeWidth={2} />
                ) : (
                  <FiEye className="text-lg sm:text-xl" strokeWidth={2} />
                )}
              </button>
            </div>
          </motion.div>

          {/* Submit Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            type="submit"
            disabled={loading}
            className={`w-full py-3 sm:py-3.5 lg:py-4 rounded-xl sm:rounded-2xl font-bold transition-all duration-300 text-sm sm:text-base lg:text-lg tracking-wide shadow-lg ${
              loading
                ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                : 'bg-gradient-to-r from-gray-900 via-gray-800 to-black hover:from-black hover:via-gray-900 hover:to-gray-800 hover:shadow-2xl text-white'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2 sm:gap-3">
                <svg className="animate-spin h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Signing In...</span>
              </span>
            ) : (
              'Sign In'
            )}
          </motion.button>

          {/* Toggle to Sign Up */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center pt-2"
          >
            <span className="text-gray-600 text-sm sm:text-base">
              Don't have an account?{' '}
            </span>
            <button
              type="button"
              onClick={onToggle}
              className="text-gray-900 hover:text-black font-bold underline-offset-4 hover:underline transition-all duration-200 text-sm sm:text-base inline-flex items-center gap-1"
            >
              Sign Up
              <svg 
                className="w-4 h-4 transform transition-transform group-hover:translate-x-1" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2.5} 
                  d="M13 7l5 5m0 0l-5 5m5-5H6" 
                />
              </svg>
            </button>
          </motion.div>
        </form>

        {/* Footer Decoration */}
        <div className="h-1.5 sm:h-2 bg-gradient-to-r from-gray-900 via-gray-600 to-gray-900"></div>
      </motion.div>
    </div>
  );
};

export default Login;