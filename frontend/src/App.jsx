import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import PublicLayout from './components/PublicLayout';
import AdminLayout from './components/AdminLayout';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import PublicGroupsPage from './pages/public/PublicGroupsPage';
import PublicReportsPage from './pages/public/PublicReportsPage';
import PublicReportDetailPage from './pages/public/PublicReportDetailPage';
import PublicProgramsPage from './pages/public/PublicProgramsPage';
import PublicProgramDetailPage from './pages/public/PublicProgramDetailPage';
import PublicGalleryPage from './pages/public/PublicGalleryPage';
import PublicVideosPage from './pages/public/PublicVideosPage';
import PublicPresentationsPage from './pages/public/PublicPresentationsPage';
import SearchPage from './pages/public/SearchPage';

const PresentationPlayerPage = lazy(() => import('./pages/public/PresentationPlayerPage'));
const LoginPage = lazy(() => import('./pages/admin/LoginPage'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const GroupsPage = lazy(() => import('./pages/admin/GroupsPage'));
const ReportsPage = lazy(() => import('./pages/admin/ReportsPage'));
const ProgramsPage = lazy(() => import('./pages/admin/ProgramsPage'));
const MediaPage = lazy(() => import('./pages/admin/MediaPage'));
const PresentationsPage = lazy(() => import('./pages/admin/PresentationsPage'));
const PresentationEditorPage = lazy(() => import('./pages/admin/PresentationEditorPage'));
const AIStudioPage = lazy(() => import('./pages/admin/AIStudioPage'));
const CategoriesPage = lazy(() => import('./pages/admin/CategoriesPage'));
const CampusesAndUsersPage = lazy(() => import('./pages/admin/CampusesAndUsersPage'));
const StudentTasksPage = lazy(() => import('./pages/student/StudentTasksPage'));
const LecturerMandatesPage = lazy(() => import('./pages/lecturer/LecturerMandatesPage'));

function getHomeByRole(role) {
  if (role === 'student') return '/student/tasks';
  if (role === 'lecturer') return '/lecturer/mandates';
  return '/admin';
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="state-box">Memeriksa sesi autentikasi...</div>;
  }
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeByRole(user.role)} replace />;
  }
  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<div className="state-box">Memuat halaman...</div>}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/groups" element={<PublicGroupsPage />} />
                <Route path="/reports" element={<PublicReportsPage />} />
                <Route path="/reports/:slug" element={<PublicReportDetailPage />} />
                <Route path="/programs" element={<PublicProgramsPage />} />
                <Route path="/programs/:id" element={<PublicProgramDetailPage />} />
                <Route path="/gallery" element={<PublicGalleryPage />} />
                <Route path="/videos" element={<PublicVideosPage />} />
                <Route path="/presentations" element={<PublicPresentationsPage />} />
                <Route path="/search" element={<SearchPage />} />
              </Route>

              <Route path="/presentations/:id/play" element={<PresentationPlayerPage mode="public" />} />
              <Route path="/admin/login" element={<LoginPage />} />
              <Route
                path="/admin/presentations/:id/play"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'admin', 'editor']}>
                    <PresentationPlayerPage mode="admin" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'admin', 'editor']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="groups" element={<GroupsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="programs" element={<ProgramsPage />} />
                <Route path="media" element={<MediaPage />} />
                <Route path="presentations" element={<PresentationsPage />} />
                <Route path="presentations/:id/edit" element={<PresentationEditorPage />} />
                <Route path="ai-studio" element={<AIStudioPage />} />
                <Route path="categories" element={<CategoriesPage />} />
                <Route
                  path="users"
                  element={
                    <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                      <CampusesAndUsersPage />
                    </ProtectedRoute>
                  }
                />
              </Route>
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="tasks" element={<StudentTasksPage />} />
              </Route>
              <Route
                path="/lecturer"
                element={
                  <ProtectedRoute allowedRoles={['lecturer']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="mandates" element={<LecturerMandatesPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
