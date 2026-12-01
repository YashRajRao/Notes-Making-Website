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
    <div
      className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4 sm:p-6"
      style={{
        backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="bg-white rounded-2xl shadow-sm w-full max-w-[400px] overflow-hidden border border-slate-200/90"
      >
        <div className="px-6 sm:px-8 pt-7 pb-5 border-b border-slate-100 text-center">
          <div className="w-10 h-10 mx-auto mb-3.5 rounded-xl bg-slate-900 flex items-center justify-center shadow-2xs">
            <FiBook className="text-white" size={18} strokeWidth={2} />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Sign in to Advanced Notes
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            Access your subjects, topics, and structured roadmaps
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Email address
            </label>
            <div className="relative group">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-700 transition-colors">
                <FiMail size={15} />
              </div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full h-10 pl-9 pr-3.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-colors text-slate-900 placeholder-slate-400 text-sm bg-white outline-none"
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-slate-700">
                Password
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={loading || resetting}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {resetting ? 'Sending...' : 'Forgot password?'}
              </button>
            </div>
            <div className="relative group">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-700 transition-colors">
                <FiLock size={15} />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full h-10 pl-9 pr-10 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-colors text-slate-900 placeholder-slate-400 text-sm bg-white outline-none"
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors p-1 rounded-md hover:bg-slate-100"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full h-10 rounded-lg font-medium transition-colors text-sm mt-1 cursor-pointer ${
              loading
                ? 'bg-slate-200 cursor-not-allowed text-slate-500'
                : 'bg-slate-900 hover:bg-slate-800 text-white shadow-2xs'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Signing in...</span>
              </span>
            ) : (
              'Sign in'
            )}
          </button>

          <div className="text-center pt-2 border-t border-slate-100">
            <span className="text-slate-500 text-xs">
              Don&apos;t have an account?{' '}
            </span>
            <button
              type="button"
              onClick={onToggle}
              className="text-slate-900 hover:underline font-semibold text-xs cursor-pointer"
            >
              Create account
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;