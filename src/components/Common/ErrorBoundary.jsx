// import React from 'react';
// import { FiAlertTriangle, FiRefreshCw, FiHome } from 'react-icons/fi';

// class ErrorBoundary extends React.Component {
//   constructor(props) {
//     super(props);
//     this.state = { 
//       hasError: false, 
//       error: null, 
//       errorInfo: null,
//       errorCount: 0
//     };
//   }

//   static getDerivedStateFromError(error) {
//     return { hasError: true };
//   }

//   componentDidCatch(error, errorInfo) {
//     // Log error details
//     console.error('[ErrorBoundary] Caught error:', {
//       error: error.toString(),
//       errorInfo: errorInfo.componentStack,
//       timestamp: new Date().toISOString(),
//     });

//     // TODO: Send to error tracking service
//     // Example: Sentry.captureException(error, { extra: errorInfo });

//     this.setState(prevState => ({
//       error,
//       errorInfo,
//       errorCount: prevState.errorCount + 1
//     }));
//   }

//   handleReset = () => {
//     this.setState({ 
//       hasError: false, 
//       error: null, 
//       errorInfo: null 
//     });
//   };

//   handleReload = () => {
//     window.location.reload();
//   };

//   render() {
//     if (this.state.hasError) {
//       return (
//         <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
//           <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8">
//             <div className="text-center mb-6">
//               <FiAlertTriangle className="mx-auto text-red-500 mb-4" size={64} />
//               <h1 className="text-3xl font-bold text-gray-800 mb-2">
//                 Oops! Something went wrong
//               </h1>
//               <p className="text-gray-600">
//                 We're sorry for the inconvenience. The error has been logged and we'll look into it.
//               </p>
//             </div>

//             {process.env.NODE_ENV === 'development' && this.state.error && (
//               <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
//                 <p className="font-semibold text-red-800 mb-2">Error Details:</p>
//                 <pre className="text-sm text-red-700 overflow-auto max-h-40">
//                   {this.state.error.toString()}
//                 </pre>
//                 {this.state.errorInfo && (
//                   <details className="mt-2">
//                     <summary className="cursor-pointer text-sm font-medium text-red-800">
//                       Component Stack
//                     </summary>
//                     <pre className="text-xs text-red-600 overflow-auto max-h-60 mt-2">
//                       {this.state.errorInfo.componentStack}
//                     </pre>
//                   </details>
//                 )}
//               </div>
//             )}

//             <div className="flex gap-4 justify-center">
//               <button
//                 onClick={this.handleReset}
//                 className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
//               >
//                 <FiRefreshCw size={20} />
//                 Try Again
//               </button>
//               <button
//                 onClick={this.handleReload}
//                 className="flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
//               >
//                 <FiHome size={20} />
//                 Reload Page
//               </button>
//             </div>

//             {this.state.errorCount > 2 && (
//               <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
//                 <p className="text-yellow-800 text-sm">
//                   <strong>Persistent Issues?</strong> Try clearing your browser cache or contact support.
//                 </p>
//               </div>
//             )}
//           </div>
//         </div>
//       );
//     }

//     return this.props.children;
//   }
// }

// export default ErrorBoundary; 
import React from 'react';
import { FiAlertTriangle, FiRefreshCw, FiHome } from 'react-icons/fi';
import { motion } from 'framer-motion';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorCount: 0
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught error:', {
      error: error.toString(),
      errorInfo: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
    });

    // TODO: Send to error tracking service
    // Example: Sentry.captureException(error, { extra: errorInfo });

    this.setState(prevState => ({
      error,
      errorInfo,
      errorCount: prevState.errorCount + 1
    }));
  }

  handleReset = () => {
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null 
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl border-2 border-gray-200 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-gray-800 to-black p-6 sm:p-8">
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center"
                >
                  <FiAlertTriangle className="text-white" size={40} />
                </motion.div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                  Something Went Wrong
                </h1>
                <p className="text-gray-200 text-sm sm:text-base">
                  We're sorry for the inconvenience. The error has been logged.
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 sm:p-8">
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="mb-6 p-4 bg-gray-50 border-2 border-gray-200 rounded-xl">
                  <p className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-gray-900 rounded-full"></span>
                    Error Details:
                  </p>
                  <pre className="text-xs sm:text-sm text-gray-700 overflow-auto max-h-40 p-3 bg-white rounded-lg border border-gray-200 font-mono">
                    {this.state.error.toString()}
                  </pre>
                  {this.state.errorInfo && (
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm font-bold text-gray-900 hover:text-black transition-colors py-2 px-3 bg-gray-100 rounded-lg">
                        📋 Component Stack
                      </summary>
                      <pre className="text-xs text-gray-600 overflow-auto max-h-60 mt-3 p-3 bg-white rounded-lg border border-gray-200 font-mono">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </details>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={this.handleReset}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg hover:shadow-xl active:scale-95"
                >
                  <FiRefreshCw size={18} />
                  <span>Try Again</span>
                </button>
                <button
                  onClick={this.handleReload}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-bold active:scale-95"
                >
                  <FiHome size={18} />
                  <span>Reload Page</span>
                </button>
              </div>

              {/* Persistent Error Warning */}
              {this.state.errorCount > 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-4 bg-gray-100 border-2 border-gray-300 rounded-xl"
                >
                  <p className="text-gray-800 text-sm font-medium">
                    <strong className="text-gray-900">⚠️ Persistent Issues?</strong>
                    <br />
                    <span className="text-xs sm:text-sm text-gray-600 block mt-1">
                      Try clearing your browser cache or contact support if the problem continues.
                    </span>
                  </p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;