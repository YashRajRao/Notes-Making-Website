// import { motion } from 'framer-motion';

// const Loading = ({ message = 'Loading...', size = 'lg' }) => {
//   const sizes = {
//     sm: 'h-8 w-8',
//     md: 'h-12 w-12',
//     lg: 'h-16 w-16',
//     xl: 'h-20 w-20',
//   };

//   return (
//     <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
//       <motion.div
//         animate={{ rotate: 360 }}
//         transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
//         className={`${sizes[size]} border-4 border-blue-200 border-t-blue-600 rounded-full mb-4`}
//       />
//       <motion.p
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         transition={{ delay: 0.2 }}
//         className="text-gray-600 font-medium"
//       >
//         {message}
//       </motion.p>
//       <motion.div
//         initial={{ opacity: 0, y: 10 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ delay: 0.4 }}
//         className="mt-2 text-sm text-gray-500"
//       >
//         📚 Preparing your notes workspace...
//       </motion.div>
//     </div>
//   );
// };

// export default Loading; 
import { motion } from 'framer-motion';

const Loading = ({ message = 'Loading...', size = 'lg', fullScreen = true }) => {
  const sizes = {
    sm: 'h-6 w-6 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-10 w-10 border-2',
    xl: 'h-12 w-12 border-2',
  };

  const content = (
    <>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
        className={`${sizes[size] || sizes.lg} border-slate-200 border-t-slate-900 rounded-full mb-3.5`}
      />

      <p className="text-slate-900 font-semibold text-sm tracking-tight">
        {message}
      </p>

      <div className="mt-1 text-xs text-slate-500">
        Preparing your workspace...
      </div>
    </>
  );

  if (fullScreen) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#FAFAFA] p-4">
        {content}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      {content}
    </div>
  );
};

export default Loading;