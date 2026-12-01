
// import { useState } from 'react';
// import { Toaster } from 'react-hot-toast';
// import { AuthProvider, useAuth } from './context/AuthContext';
// import ErrorBoundary from './components/Common/ErrorBoundary';
// import Header from './components/Layout/Header';
// import Breadcrumb from './components/Layout/Breadcrumb';
// import SubjectsView from './components/Notes/SubjectsView';
// import TopicsView from './components/Notes/TopicsView';
// import Login from './components/Auth/Login';
// import Signup from './components/Auth/Signup';
// import Loading from './components/Common/Loading';
// import './App.css';

// function AppContent() {
//   const { currentUser } = useAuth();
//   const [showLogin, setShowLogin] = useState(true);
//   const [selectedSubject, setSelectedSubject] = useState(null);
//   const [breadcrumbPath, setBreadcrumbPath] = useState([]);

//   const handleSelectSubject = (subject) => {
//     try {
//       setSelectedSubject(subject);
//       setBreadcrumbPath([
//         {
//           id: subject.id,
//           name: subject.title,
//           icon: subject.icon,
//           type: 'subject',
//         },
//       ]);
//       console.log('[App] Subject selected:', subject.id);
//     } catch (error) {
//       console.error('[App] Error selecting subject:', error);
//     }
//   };

//   const handleNavigate = (item) => {
//     try {
//       if (!item) {
//         // Navigate to home
//         setSelectedSubject(null);
//         setBreadcrumbPath([]);
//         console.log('[App] Navigated to home');
//       } else if (item.type === 'subject') {
//         // Navigate to subject
//         setSelectedSubject({ id: item.id, title: item.name, icon: item.icon });
//         setBreadcrumbPath([item]);
//         console.log('[App] Navigated to subject:', item.id);
//       }
//     } catch (error) {
//       console.error('[App] Error navigating:', error);
//     }
//   };

//   const handleBack = () => {
//     try {
//       setSelectedSubject(null);
//       setBreadcrumbPath([]);
//       console.log('[App] Navigated back to subjects');
//     } catch (error) {
//       console.error('[App] Error going back:', error);
//     }
//   };

//   if (currentUser === undefined) {
//     return <Loading />;
//   }

//   if (!currentUser) {
//     return (
//       <ErrorBoundary>
//         {showLogin ? (
//           <Login onToggle={() => setShowLogin(false)} />
//         ) : (
//           <Signup onToggle={() => setShowLogin(true)} />
//         )}
//       </ErrorBoundary>
//     );
//   }

//   return (
//     <ErrorBoundary>
//       <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
//         <Header />
        
//         <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//           {/* Breadcrumb */}
//           {breadcrumbPath.length > 0 && (
//             <div className="mb-6">
//               <Breadcrumb path={breadcrumbPath} onNavigate={handleNavigate} />
//             </div>
//           )}

//           {/* Main Content */}
//           <ErrorBoundary>
//             {!selectedSubject ? (
//               <SubjectsView onSelectSubject={handleSelectSubject} />
//             ) : (
//               <TopicsView subject={selectedSubject} onBack={handleBack} />
//             )}
//           </ErrorBoundary>
//         </main>

//         {/* Toast Notifications */}
//         <Toaster
//           position="top-right"
//           toastOptions={{
//             duration: 3000,
//             style: {
//               background: '#363636',
//               color: '#fff',
//             },
//             success: {
//               duration: 3000,
//               iconTheme: {
//                 primary: '#4ade80',
//                 secondary: '#fff',
//               },
//             },
//             error: {
//               duration: 4000,
//               iconTheme: {
//                 primary: '#ef4444',
//                 secondary: '#fff',
//               },
//             },
//           }}
//         />
//       </div>
//     </ErrorBoundary>
//   );
// }

// function App() {
//   return (
//     <ErrorBoundary>
//       <AuthProvider>
//         <AppContent />
//       </AuthProvider>
//     </ErrorBoundary>
//   );
// }

// export default App; 
import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/Common/ErrorBoundary';
import Header from './components/Layout/Header';
import Breadcrumb from './components/Layout/Breadcrumb';
import SubjectsView from './components/Notes/SubjectsView';
import TopicsView from './components/Notes/TopicsView';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Loading from './components/Common/Loading';
import './App.css';

function AppContent() {
  const { currentUser } = useAuth();
  const [showLogin, setShowLogin] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [breadcrumbPath, setBreadcrumbPath] = useState([]);

  useEffect(() => {
    setSelectedSubject(null);
    setBreadcrumbPath([]);
    setShowLogin(true);
  }, [currentUser?.uid]);

  const handleSelectSubject = (subject) => {
    try {
      setSelectedSubject(subject);
      setBreadcrumbPath([
        {
          id: subject.id,
          name: subject.title,
          icon: subject.icon,
          type: 'subject',
        },
      ]);
      console.log('[App] Subject selected:', subject.id);
    } catch (error) {
      console.error('[App] Error selecting subject:', error);
    }
  };

  const handleNavigate = (item) => {
    try {
      if (!item) {
        // Navigate to home
        setSelectedSubject(null);
        setBreadcrumbPath([]);
        console.log('[App] Navigated to home');
      } else if (item.type === 'subject') {
        // Navigate to subject
        setSelectedSubject((prev) =>
          prev?.id === item.id ? prev : { id: item.id, title: item.name, icon: item.icon }
        );
        setBreadcrumbPath([item]);
        console.log('[App] Navigated to subject:', item.id);
      }
    } catch (error) {
      console.error('[App] Error navigating:', error);
    }
  };

  const handleBack = () => {
    try {
      setSelectedSubject(null);
      setBreadcrumbPath([]);
      console.log('[App] Navigated back to subjects');
    } catch (error) {
      console.error('[App] Error going back:', error);
    }
  };

  if (currentUser === undefined) {
    return <Loading message="Loading your workspace..." />;
  }

  if (!currentUser) {
    return (
      <ErrorBoundary>
        {showLogin ? (
          <Login onToggle={() => setShowLogin(false)} />
        ) : (
          <Signup onToggle={() => setShowLogin(true)} />
        )}
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FAFAFA] text-slate-900">
        <Header />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {breadcrumbPath.length > 0 && (
            <Breadcrumb path={breadcrumbPath} onNavigate={handleNavigate} />
          )}

          <ErrorBoundary>
            {!selectedSubject ? (
              <SubjectsView onSelectSubject={handleSelectSubject} />
            ) : (
              <TopicsView subject={selectedSubject} onBack={handleBack} />
            )}
          </ErrorBoundary>
        </main>
      </div>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#0f172a',
              color: '#f8fafc',
              borderRadius: '10px',
              padding: '12px 14px',
              fontSize: '13px',
              fontWeight: '500',
              border: '1px solid #1e293b',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.16)',
            },
            success: {
              duration: 3000,
              style: {
                background: '#0f172a',
                border: '1px solid #334155',
              },
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              style: {
                background: '#0f172a',
                border: '1px solid #7f1d1d',
              },
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
            loading: {
              style: {
                background: '#0f172a',
                border: '1px solid #334155',
              },
              iconTheme: {
                primary: '#94a3b8',
                secondary: '#fff',
              },
            },
          }}
        />
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;