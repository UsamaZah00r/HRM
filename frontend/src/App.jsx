import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import AdminDashboard from './pages/AdminDashboard'
import ClientDashboard from './pages/ClientDashboard'
import CandidateDashboard from './pages/CandidateDashboard'
import CandidateProfile from './pages/CandidateProfile'
import CandidateJobs from './pages/CandidateJobs'
import CandidateApplications from './pages/CandidateApplications'
import JobDetail from './pages/JobDetail'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          
          {/* Admin Routes */}
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminDashboard />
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
      </Router>
    </AuthProvider>
  )
}

export default App
