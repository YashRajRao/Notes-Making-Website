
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
// import WorkspaceIntegrity from './components/Notes/WorkspaceIntegrity';
import DeletionStatus from './components/Common/DeletionStatus';
import './App.css';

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
import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/Common/ErrorBoundary';
import Header from './components/Layout/Header';
import WorkspaceSidebar from './components/Layout/WorkspaceSidebar';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { useWorkspace } from './context/useWorkspace';
import Breadcrumb from './components/Layout/Breadcrumb';
import SubjectsView from './components/Notes/SubjectsView';
import Login from './components/Auth/Login';
import Loading from './components/Common/Loading';
import './App.css';

const TopicsView = lazy(() => import('./components/Notes/TopicsView'));
const WorkspaceHub = lazy(() => import('./components/Notes/WorkspaceHub'));
const StudyWorkspace = lazy(() => import('./components/Study/StudyWorkspace'));
const WorkspaceAnalytics = lazy(() => import('./components/Notes/WorkspaceAnalytics'));
const WorkspaceIntegrity = lazy(() => import('./components/Notes/WorkspaceIntegrity'));
const Signup = lazy(() => import('./components/Auth/Signup'));

function AppContent() {
  const { currentUser } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const [showLogin, setShowLogin] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [breadcrumbPath, setBreadcrumbPath] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [workspaceView, setWorkspaceView] = useState('home');
  const [navigationTarget, setNavigationTarget] = useState(null);
  const { data: workspaceData, loading: workspaceLoading, error: workspaceError, synced: workspaceSynced, recordRecent, online } = useWorkspace();
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  useEffect(() => {
    setSelectedSubject(null);
    setBreadcrumbPath([]);
    setShowLogin(true);
    setSidebarOpen(false);
    setWorkspaceView('home');
    setNavigationTarget(null);
  }, [currentUser?.uid]);

  useEffect(() => {
    if (selectedSubject && workspaceSynced?.subjects && workspaceData.subjects && !workspaceError && !workspaceLoading &&
        !workspaceData.subjects.some((subject) => subject.id === selectedSubject.id)) {
      setSelectedSubject(null);
      setBreadcrumbPath([]);
      setNavigationTarget(null);
      setWorkspaceView('home');
    }
  }, [selectedSubject, workspaceData.subjects, workspaceError, workspaceLoading, workspaceSynced?.subjects]);

  const handleSelectSubject = (subject) => {
    try {
      setSelectedSubject(subject);
      setWorkspaceView('home');
      setNavigationTarget(null);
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

  const handleWorkspaceNavigate = (subject, topic, concept) => {
    setWorkspaceView('home');
    setSelectedSubject(subject);
    setBreadcrumbPath([{ id: subject.id, name: subject.title, icon: subject.icon, type: 'subject' }]);
    setNavigationTarget({ subjectId: subject.id, topicId: topic?.id, conceptId: concept?.id });
    if (topic) recordRecent(subject, topic, concept);
  };

  const handleNavigate = (item) => {
    try {
      if (!item) {
        // Navigate to home
        setSelectedSubject(null);
        setBreadcrumbPath([]);
        setWorkspaceView('home');
        setNavigationTarget(null);
        console.log('[App] Navigated to home');
      } else if (item.type === 'subject') {
        // Navigate to subject
        setSelectedSubject((prev) =>
          prev?.id === item.id ? prev : { id: item.id, title: item.name, icon: item.icon }
        );
        setBreadcrumbPath([item]);
        setWorkspaceView('home');
        setNavigationTarget(null);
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
      setWorkspaceView('home');
      setNavigationTarget(null);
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
        <Suspense fallback={<Loading message="Loading..." />}>
          {showLogin ? (
            <Login onToggle={() => setShowLogin(false)} />
          ) : (
            <Signup onToggle={() => setShowLogin(true)} />
          )}
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FAFAFA] text-slate-900">
        <Header onOpenWorkspace={() => setSidebarOpen(true)} onOpenSearch={() => setWorkspaceView('search')} />
        <WorkspaceSidebar open={sidebarOpen} onClose={closeSidebar} data={workspaceData} loading={workspaceLoading} error={workspaceError}
          onNavigate={handleWorkspaceNavigate} onHome={handleBack} onViewChange={setWorkspaceView}
          selection={workspaceView !== 'home' ? null : navigationTarget} activeView={workspaceView} />

        <DeletionStatus />
        {!online && <div role="status" className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-800">Offline: saved text copies are available under Offline notes. Study updates require a connection.</div>}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {workspaceView === 'home' && breadcrumbPath.length > 0 && (
            <Breadcrumb path={breadcrumbPath} onNavigate={handleNavigate} />
          )}

          <ErrorBoundary>
            <Suspense fallback={<Loading message="Loading workspace..." />}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={workspaceView === 'home' ? (selectedSubject ? `subject:${selectedSubject.id}` : 'subjects') : workspaceView}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: 'easeInOut' }}
                >
                  {workspaceView === 'integrity' ? (
                    <WorkspaceIntegrity onBack={handleBack} />
                  ) : workspaceView === 'analytics' ? (
                    <WorkspaceAnalytics data={workspaceData} loading={workspaceLoading} error={workspaceError} onBack={handleBack} />
                  ) : ['planner', 'flashcards', 'offline'].includes(workspaceView) ? (
                    <StudyWorkspace key={workspaceView} view={workspaceView} onNavigate={handleWorkspaceNavigate} onBack={handleBack} />
                  ) : workspaceView !== 'home' ? (
                    <WorkspaceHub key={workspaceView} view={workspaceView} onNavigate={handleWorkspaceNavigate} onBack={handleBack} />
                  ) : !selectedSubject ? (
                    <SubjectsView onSelectSubject={handleSelectSubject} />
                  ) : (
                    <TopicsView key={selectedSubject.id} subject={selectedSubject} onBack={handleBack} navigationTarget={navigationTarget} />
                  )}
                </motion.div>
              </AnimatePresence>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.22, ease: 'easeInOut' }}>
        <AuthProvider>
          <WorkspaceProvider><AppContent /></WorkspaceProvider>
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
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;