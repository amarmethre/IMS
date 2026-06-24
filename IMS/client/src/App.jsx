import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import InternshipsPublicPage from './pages/InternshipsPublicPage';

// Layouts
import StudentLayout from './layouts/StudentLayout';
import FacultyLayout from './layouts/FacultyLayout';
import CompanyLayout from './layouts/CompanyLayout';
import AdminLayout from './layouts/AdminLayout';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentBrowse from './pages/student/Browse';
import StudentApplications from './pages/student/Applications';
import StudentReports from './pages/student/Reports';
import StudentProfile from './pages/student/Profile';

// Faculty Pages
import FacultyDashboard from './pages/faculty/Dashboard';
import FacultyMentees from './pages/faculty/Mentees';
import FacultyApplications from './pages/faculty/Applications';
import FacultyReports from './pages/faculty/Reports';

// Company Pages
import CompanyDashboard from './pages/company/Dashboard';
import CompanyPostInternship from './pages/company/PostInternship';
import CompanyInternships from './pages/company/Internships';
import CompanyApplicants from './pages/company/Applicants';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminCompanies from './pages/admin/Companies';
import AdminAnalytics from './pages/admin/Analytics';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 1000 * 60 } }
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' },
            }}
          />
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/internships" element={<InternshipsPublicPage />} />

            {/* Student */}
            <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentLayout /></ProtectedRoute>}>
              <Route index element={<StudentDashboard />} />
              <Route path="browse" element={<StudentBrowse />} />
              <Route path="applications" element={<StudentApplications />} />
              <Route path="reports" element={<StudentReports />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>

            {/* Faculty */}
            <Route path="/faculty" element={<ProtectedRoute allowedRoles={['faculty']}><FacultyLayout /></ProtectedRoute>}>
              <Route index element={<FacultyDashboard />} />
              <Route path="mentees" element={<FacultyMentees />} />
              <Route path="applications" element={<FacultyApplications />} />
              <Route path="reports" element={<FacultyReports />} />
            </Route>

            {/* Company */}
            <Route path="/company" element={<ProtectedRoute allowedRoles={['company']}><CompanyLayout /></ProtectedRoute>}>
              <Route index element={<CompanyDashboard />} />
              <Route path="post" element={<CompanyPostInternship />} />
              <Route path="internships" element={<CompanyInternships />} />
              <Route path="applicants" element={<CompanyApplicants />} />
            </Route>

            {/* Admin */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="companies" element={<AdminCompanies />} />
              <Route path="analytics" element={<AdminAnalytics />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
