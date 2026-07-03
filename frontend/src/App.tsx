import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './store/AuthContext';
import { ToastProvider } from './store/ToastContext';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import OTPVerificationPage from './pages/OTPVerificationPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ManageStudents from './pages/ManageStudents';
import ManageQuestions from './pages/ManageQuestions';
import InterviewHistory from './pages/InterviewHistory';
import InterviewSessionPage from './pages/InterviewSessionPage';
import SessionFeedbackPage from './pages/SessionFeedbackPage';
import StartInterviewPage from './pages/StartInterviewPage';
import HistoryPage from './pages/HistoryPage';
import FeedbackReportsPage from './pages/FeedbackReportsPage';
import PerformanceAnalyticsPage from './pages/PerformanceAnalyticsPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';
import ResumeUploadPage from './pages/ResumeUploadPage';
import LeaderboardPage from './pages/LeaderboardPage';
import PublicProfilePage from './pages/PublicProfilePage';
import SetupAccessKeyPage from './pages/SetupAccessKeyPage';
import AiLiveInterview from './pages/AiLiveInterview';
import AiInterviewReport from './pages/AiInterviewReport';

const ProtectedRoute: React.FC<{ children: React.ReactNode; role?: 'STUDENT' | 'ADMIN' }> = ({ children, role }) => {

  const { user, loading } = useAuth();

  if (loading) return (
    <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Authorizing Session</p>
    </div>
  );
  
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'} />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/setup-key" element={<SetupAccessKeyPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            <Route path="/otp-verification" element={<OTPVerificationPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            
            {/* Student Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute role="STUDENT">
                <StudentDashboard />
              </ProtectedRoute>
            } />

             <Route path="/start-interview" element={
              <ProtectedRoute role="STUDENT">
                <Navigate to="/interview/new" replace />
              </ProtectedRoute>
            } />

             <Route path="/interview/new" element={
              <ProtectedRoute role="STUDENT">
                <StartInterviewPage />
              </ProtectedRoute>
            } />

             <Route path="/interview/ai/dashboard" element={
              <ProtectedRoute role="STUDENT">
                <ResumeUploadPage />
              </ProtectedRoute>
            } />

             <Route path="/interview/ai/live/:sessionId" element={
              <ProtectedRoute role="STUDENT">
                <AiLiveInterview />
              </ProtectedRoute>
            } />

             <Route path="/interview/ai/report/:sessionId" element={
              <ProtectedRoute role="STUDENT">
                <AiInterviewReport />
              </ProtectedRoute>
            } />

            <Route path="/history" element={
              <ProtectedRoute role="STUDENT">
                 <HistoryPage />
              </ProtectedRoute>
            } />

             <Route path="/feedback-reports" element={
              <ProtectedRoute role="STUDENT">
                 <FeedbackReportsPage />
              </ProtectedRoute>
            } />

             <Route path="/analytics" element={
              <ProtectedRoute role="STUDENT">
                 <PerformanceAnalyticsPage />
              </ProtectedRoute>
            } />

             <Route path="/leaderboard" element={
              <ProtectedRoute role="STUDENT">
                 <LeaderboardPage />
              </ProtectedRoute>
            } />

             <Route path="/profile" element={
              <ProtectedRoute role="STUDENT">
                 <PublicProfilePage />
              </ProtectedRoute>
            } />
             
             <Route path="/profile/:userId" element={
              <ProtectedRoute role="STUDENT">
                 <PublicProfilePage />
              </ProtectedRoute>
            } />

            <Route path="/interview/:id" element={
              <ProtectedRoute role="STUDENT">
                <InterviewSessionPage />
              </ProtectedRoute>
            } />

            <Route path="/feedback/:id" element={
              <ProtectedRoute role="STUDENT">
                <SessionFeedbackPage />
              </ProtectedRoute>
            } />

            <Route path="/settings" element={
              <ProtectedRoute role="STUDENT">
                <ProfileSettingsPage />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute role="ADMIN">
                <Navigate to="/admin/dashboard" replace />
              </ProtectedRoute>
            } />

            <Route path="/admin/dashboard" element={
              <ProtectedRoute role="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            } />

            <Route path="/admin/students" element={
              <ProtectedRoute role="ADMIN">
                <ManageStudents />
              </ProtectedRoute>
            } />

            <Route path="/admin/questions" element={
              <ProtectedRoute role="ADMIN">
                <ManageQuestions />
              </ProtectedRoute>
            } />

            <Route path="/admin/history" element={
              <ProtectedRoute role="ADMIN">
                <InterviewHistory />
              </ProtectedRoute>
            } />

            <Route path="/admin/feedback" element={
              <ProtectedRoute role="ADMIN">
                <FeedbackReportsPage />
              </ProtectedRoute>
            } />

            <Route path="/admin/analytics" element={
              <ProtectedRoute role="ADMIN">
                <PerformanceAnalyticsPage />
              </ProtectedRoute>
            } />

            <Route path="/admin/profile" element={
              <ProtectedRoute role="ADMIN">
                <ProfileSettingsPage />
              </ProtectedRoute>
            } />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
