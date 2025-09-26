import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Layout/Header';
import Sidebar from './components/Layout/Sidebar';
import NotificationContainer from './components/NotificationContainer';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitPaper from './pages/author/SubmitPaper';
import MyPapers from './pages/author/MyPapers';
import AssignedPapers from './pages/reviewer/AssignedPapers';
import ManageUsers from './pages/admin/ManageUsers';
import AssignReviewers from './pages/admin/AssignReviewers';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-gray-50">
    <Header />
    <div className="flex">
      <Sidebar />
      <main className="flex-1">
        {children}
      </main>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <NotificationContainer />
          <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Navigate to="/dashboard" replace />
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          {/* Author Routes */}
          <Route path="/author/submit" element={
            <ProtectedRoute requiredRole="author">
              <AppLayout>
                <SubmitPaper />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/author/papers" element={
            <ProtectedRoute requiredRole="author">
              <AppLayout>
                <MyPapers />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          {/* Reviewer Routes */}
          <Route path="/reviewer/papers" element={
            <ProtectedRoute requiredRole="reviewer">
              <AppLayout>
                <AssignedPapers />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/reviewer/reviews" element={
            <ProtectedRoute requiredRole="reviewer">
              <AppLayout>
                <div className="p-6">
                  <h1 className="text-3xl font-bold text-gray-900">My Reviews</h1>
                  <p className="mt-2 text-gray-600">Your completed reviews will appear here.</p>
                </div>
              </AppLayout>
            </ProtectedRoute>
          } />
          
          {/* Admin Routes */}
          <Route path="/admin/users" element={
            <ProtectedRoute requiredRole="admin">
              <AppLayout>
                <ManageUsers />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/papers" element={
            <ProtectedRoute requiredRole="admin">
              <AppLayout>
                <div className="p-6">
                  <h1 className="text-3xl font-bold text-gray-900">All Papers</h1>
                  <p className="mt-2 text-gray-600">All submitted papers will appear here.</p>
                </div>
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/assign" element={
            <ProtectedRoute requiredRole="admin">
              <AppLayout>
                <AssignReviewers />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          {/* Settings */}
          <Route path="/settings" element={
            <ProtectedRoute>
              <AppLayout>
                <div className="p-6">
                  <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                  <p className="mt-2 text-gray-600">Manage your account settings.</p>
                </div>
              </AppLayout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </NotificationProvider>
  </AuthProvider>
  );
}

export default App;