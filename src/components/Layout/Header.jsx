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
import { FiLogOut, FiUser, FiMenu, FiX, FiLayers, FiSearch, FiMoon, FiSun } from 'react-icons/fi';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useWorkspace } from '../../context/useWorkspace';

const Header = ({ onOpenWorkspace, onOpenSearch }) => {
  const { theme, setTheme } = useWorkspace();
  const { currentUser, logout } = useAuth();
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const userName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User';

  return (
    <header className="bg-white/85 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onOpenWorkspace} aria-label="Open workspace menu" aria-haspopup="dialog" className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"><FiMenu size={19} /></button>
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center shadow-2xs">
              <FiLayers className="text-white" size={16} strokeWidth={2.2} />
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-[15px] font-semibold tracking-tight text-slate-900">
                Advanced Notes
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200/70">
                Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2.5">
            <button type="button" onClick={onOpenSearch} aria-label="Search workspace" title="Search workspace" className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"><FiSearch size={18} /></button>
            <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={theme === 'dark'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'} className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100">{theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}</button>
            <div className="hidden sm:flex items-center gap-2.5">
            <div className="flex items-center gap-2 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200/80">
              <div className="w-5 h-5 rounded-md bg-slate-900 flex items-center justify-center">
                <FiUser className="text-white" size={12} />
              </div>
              <span className="text-slate-700 font-medium text-xs max-w-[160px] truncate">
                {userName}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-colors text-xs font-medium cursor-pointer"
            >
              <FiLogOut size={13} />
              <span>Sign out</span>
            </button>
            </div>
          </div>

          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="sm:hidden w-8 h-8 flex items-center justify-center text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Toggle account menu"
          >
            {showMobileMenu ? <FiX size={18} /> : <FiUser size={18} />}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showMobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="sm:hidden overflow-hidden border-t border-slate-200/80 py-3 space-y-2.5"
            >
              <div className="flex items-center gap-2.5 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/80">
                <div className="w-7 h-7 rounded-md bg-slate-900 flex items-center justify-center">
                  <FiUser className="text-white" size={14} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500">Signed in as</p>
                  <p className="text-slate-900 font-medium text-xs truncate">{userName}</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-xs font-medium"
              >
                <FiLogOut size={14} />
                <span>Sign out</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Header;