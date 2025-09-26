import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FileText, Users, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { statsService } from '../lib/dataService';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [authorStats, setAuthorStats] = useState({
    submitted: 0,
    underReview: 0,
    approved: 0,
    rejected: 0
  });
  const [reviewerStats, setReviewerStats] = useState({
    assigned: 0,
    completed: 0,
    pending: 0
  });
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    totalPapers: 0,
    pendingReviews: 0,
    needsAssignment: 0
  });

  useEffect(() => {
    if (user) {
      if (user.role === 'author') {
        setAuthorStats(statsService.getAuthorStats(user.id));
      } else if (user.role === 'reviewer') {
        setReviewerStats(statsService.getReviewerStats(user.id));
      } else if (user.role === 'admin') {
        setAdminStats(statsService.getAdminStats());
      }
    }
  }, [user]);

  const renderAuthorDashboard = () => (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Author Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Submitted</p>
              <p className="text-2xl font-bold text-gray-900">{authorStats.submitted}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Under Review</p>
              <p className="text-2xl font-bold text-gray-900">{authorStats.underReview}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Approved</p>
              <p className="text-2xl font-bold text-gray-900">{authorStats.approved}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Rejected</p>
              <p className="text-2xl font-bold text-gray-900">{authorStats.rejected}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Papers</h3>
        </div>
        <div className="px-6 py-4">
          <div className="text-sm text-gray-500">
            Your recently submitted papers will appear here.
          </div>
        </div>
      </div>
    </div>
  );

  const renderReviewerDashboard = () => (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Reviewer Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Assigned Papers</p>
              <p className="text-2xl font-bold text-gray-900">{reviewerStats.assigned}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{reviewerStats.completed}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending</p>
              <p className="text-2xl font-bold text-gray-900">{reviewerStats.pending}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Assigned Papers</h3>
        </div>
        <div className="px-6 py-4">
          <div className="text-sm text-gray-500">
            Papers assigned for review will appear here.
          </div>
        </div>
      </div>
    </div>
  );

  const renderAdminDashboard = () => (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{adminStats.totalUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Papers</p>
              <p className="text-2xl font-bold text-gray-900">{adminStats.totalPapers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending Reviews</p>
              <p className="text-2xl font-bold text-gray-900">{adminStats.pendingReviews}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Needs Assignment</p>
              <p className="text-2xl font-bold text-gray-900">{adminStats.needsAssignment}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Submissions</h3>
          </div>
          <div className="px-6 py-4">
            <div className="text-sm text-gray-500">
              Recent paper submissions will appear here.
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">System Activity</h3>
          </div>
          <div className="px-6 py-4">
            <div className="text-sm text-gray-500">
              System activity and metrics will appear here.
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      {user?.role === 'admin' && renderAdminDashboard()}
      {user?.role === 'reviewer' && renderReviewerDashboard()}
      {user?.role === 'author' && renderAuthorDashboard()}
    </div>
  );
};

export default Dashboard;