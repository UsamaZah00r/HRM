
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import NotificationContainer from './components/notifications/NotificationContainer'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import AdminDashboard from './pages/AdminDashboard'
import AdminClientRequests from './pages/AdminClientRequests'
import AdminClients from './pages/AdminClients'
import AdminAnalytics from './pages/AdminAnalytics'
import AdminAuditLogs from './pages/AdminAuditLogs'
import ClientDashboard from './pages/ClientDashboard'
import ClientJobs from './pages/ClientJobs'
import ClientApplications from './pages/ClientApplications'
import ClientTeam from './pages/ClientTeam'
import CandidateDashboard from './pages/CandidateDashboard'
import CandidateProfile from './pages/CandidateProfile'
import CandidateJobs from './pages/CandidateJobs'
import CandidateApplications from './pages/CandidateApplications'
import JobDetail from './pages/JobDetail'
import AdminManagement from './pages/adminManagement'
import { DebugAuth } from './components/DebugAuth'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

function App() {
  return (
    // ✅ AuthProvider MUST be OUTSIDE Router
    <AuthProvider>
      <DebugAuth />
      <Router>
        <NotificationProvider>
          <Routes>
            {/* Public Route */}
            <Route path="/" element={<HomePage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            {/* Admin Routes */}
            <Route 
              path="/admin/dashboard" 
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/requests" 
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminClientRequests />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/clients" 
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminClients />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/analytics" 
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminAnalytics />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/audit-logs" 
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminAuditLogs />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/admin/management" 
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminManagement />
                </ProtectedRoute>
              } 
            />

            {/* Client Routes */}
            <Route 
              path="/client/dashboard" 
              element={
                <ProtectedRoute requiredRole="CLIENT">
                  <ClientDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/client/jobs" 
              element={
                <ProtectedRoute requiredRole="CLIENT">
                  <ClientJobs />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/client/applications" 
              element={
                <ProtectedRoute requiredRole="CLIENT">
                  <ClientApplications />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/client/team" 
              element={
                <ProtectedRoute requiredRole="CLIENT">
                  <ClientTeam />
                </ProtectedRoute>
              } 
            />
            
            {/* Candidate Routes */}
            <Route 
              path="/candidate/dashboard" 
              element={
                <ProtectedRoute requiredRole="CANDIDATE">
                  <CandidateDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/candidate/profile" 
              element={
                <ProtectedRoute requiredRole="CANDIDATE">
                  <CandidateProfile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/candidate/jobs" 
              element={
                <ProtectedRoute requiredRole="CANDIDATE">
                  <CandidateJobs />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/candidate/applications" 
              element={
                <ProtectedRoute requiredRole="CANDIDATE">
                  <CandidateApplications />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/candidate/jobs/:jobId" 
              element={
                <ProtectedRoute requiredRole="CANDIDATE">
                  <JobDetail />
                </ProtectedRoute>
              } 
            />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <NotificationContainer />
        </NotificationProvider>
      </Router>
    </AuthProvider>
  )
}

export default App
