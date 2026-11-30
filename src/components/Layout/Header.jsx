// import { useAuth } from '../../context/AuthContext';
// import { FiLogOut, FiUser } from 'react-icons/fi';

// const Header = () => {
//   const { currentUser, logout } = useAuth();

//   const handleLogout = async () => {
//     try {
//       await logout();
//     } catch (error) {
//       console.error('Failed to log out', error);
//       alert('Failed to logout. Please try again.');
//     }
//   };

//   return (
//     <header className="bg-white shadow-md sticky top-0 z-40">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="flex justify-between items-center py-4">
//           <div className="flex items-center gap-3">
//             <span className="text-3xl">📚</span>
//             <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-800 bg-clip-text text-transparent">
//               Advanced Notes
//             </h1>
//           </div>
          
//           <div className="flex items-center gap-4">
//             <div className="hidden sm:flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
//               <FiUser className="text-gray-600" />
//               <span className="text-gray-700 font-medium">
//                 {currentUser?.displayName || currentUser?.email?.split('@')[0]}
//               </span>
//             </div>
            
//             <button
//               onClick={handleLogout}
//               className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-md hover:shadow-lg"
//             >
//               <FiLogOut />
//               <span className="hidden sm:inline">Logout</span>
//             </button>
//           </div>
//         </div>
//       </div>
//     </header>
//   );
// };

// export default Header; 
import { useAuth } from '../../context/AuthContext';
import { FiLogOut, FiUser, FiMenu } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { useState } from 'react';

const Header = () => {
  const { currentUser, logout } = useAuth();
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out', error);
      alert('Failed to logout. Please try again.');
    }
  };

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50 border-b-2 border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-3 sm:py-4">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 sm:gap-3"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-gray-800 to-black flex items-center justify-center shadow-lg">
              <span className="text-xl sm:text-2xl">📚</span>
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 via-black to-gray-800">
                Advanced Notes
              </h1>
              <p className="text-xs text-gray-600 font-medium hidden sm:block">
                Your Knowledge Hub
              </p>
            </div>
          </motion.div>
          
          {/* Desktop Menu */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden sm:flex items-center gap-3"
          >
            {/* User Info */}
            <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-xl border-2 border-gray-200">
              <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center">
                <FiUser className="text-white" size={16} />
              </div>
              <span className="text-gray-900 font-bold text-sm">
                {currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User'}
              </span>
            </div>
            
            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-black transition-all shadow-lg hover:shadow-xl font-bold active:scale-95"
            >
              <FiLogOut size={16} />
              <span>Logout</span>
            </button>
          </motion.div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="sm:hidden w-10 h-10 flex items-center justify-center text-gray-900 hover:bg-gray-100 rounded-lg transition-all active:scale-95"
          >
            <FiMenu size={24} />
          </button>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="sm:hidden border-t-2 border-gray-200 py-4 space-y-3"
          >
            {/* User Info Mobile */}
            <div className="flex items-center gap-3 bg-gray-100 px-4 py-3 rounded-xl border-2 border-gray-200">
              <div className="w-10 h-10 rounded-lg bg-gray-900 flex items-center justify-center">
                <FiUser className="text-white" size={18} />
              </div>
              <div>
                <p className="text-xs text-gray-600 font-medium">Signed in as</p>
                <p className="text-gray-900 font-bold text-sm">
                  {currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User'}
                </p>
              </div>
            </div>

            {/* Logout Button Mobile */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all shadow-lg font-bold active:scale-95"
            >
              <FiLogOut size={18} />
              <span>Logout</span>
            </button>
          </motion.div>
        )}
      </div>
    </header>
  );
};


export default Header;