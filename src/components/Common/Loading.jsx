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
    sm: 'h-8 w-8 border-2',
    md: 'h-12 w-12 border-3',
    lg: 'h-16 w-16 border-4',
    xl: 'h-20 w-20 border-4',
  };

  const content = (
    <>
      {/* Spinner */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className={`${sizes[size]} border-gray-200 border-t-gray-900 rounded-full mb-4`}
      />

      {/* Message */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-gray-900 font-bold text-sm sm:text-base"
      >
        {message}
      </motion.p>

      {/* Subtitle */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-2 text-xs sm:text-sm text-gray-600 font-medium"
      >
        📚 Preparing your workspace...
      </motion.div>

      {/* Progress Dots */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="flex items-center gap-2 mt-4"
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.2,
            }}
            className="w-2 h-2 bg-gray-400 rounded-full"
          />
        ))}
      </motion.div>
    </>
  );

  if (fullScreen) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 p-4">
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