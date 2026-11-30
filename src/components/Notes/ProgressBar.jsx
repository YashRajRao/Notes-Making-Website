// import { motion } from 'framer-motion';

// const ProgressBar = ({ value, max = 100, color = 'blue', showLabel = true }) => {
//   const percentage = Math.round((value / max) * 100);

//   const colorClasses = {
//     blue: 'bg-blue-600',
//     green: 'bg-green-600',
//     purple: 'bg-purple-600',
//     orange: 'bg-orange-600',
//     red: 'bg-red-600',
//   };

//   return (
//     <div className="w-full">
//       {showLabel && (
//         <div className="flex justify-between text-sm text-gray-600 mb-1">
//           <span>Progress</span>
//           <span>{percentage}%</span>
//         </div>
//       )}
//       <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
//         <motion.div
//           initial={{ width: 0 }}
//           animate={{ width: `${percentage}%` }}
//           transition={{ duration: 0.5, ease: 'easeOut' }}
//           className={`h-2.5 rounded-full ${colorClasses[color] || colorClasses.blue}`}
//         />
//       </div>
//     </div>
//   );
// };

// export default ProgressBar; 
import { motion } from 'framer-motion';

const ProgressBar = ({ value, max = 100, showLabel = true, label = 'Progress' }) => {
  const percentage = max <= 0
    ? 0
    : Math.max(0, Math.min(Math.round((value / max) * 100), 100));

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center text-sm text-gray-700 mb-2">
          <span className="font-semibold">{label}</span>
          <span className="font-bold text-gray-900">{percentage}%</span>
        </div>
      )}
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-3 rounded-full bg-gradient-to-r from-gray-600 via-gray-800 to-black relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressBar;