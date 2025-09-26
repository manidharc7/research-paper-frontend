import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle, Clock, AlertCircle, UserPlus, Search, X } from 'lucide-react';
import { Paper, User, Review } from '../../types';
import { paperService, userService, reviewService } from '../../lib/dataService';
import { useNotification } from '../../context/NotificationContext';

const AssignReviewers: React.FC = () => {
  const { addNotification } = useNotification();
  const [papers, setPapers] = useState<Paper[]>([]);
  const [reviewers, setReviewers] = useState<User[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [selectedReviewers, setSelectedReviewers] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);

  useEffect(() => {
    setPapers(paperService.getAllPapers());
    setReviews(reviewService.getAllReviews());
    
    // Try to fetch reviewers from backend first, fallback to localStorage
    const fetchReviewers = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (token) {
          // Try to fetch from backend
          const response = await fetch('http://localhost:8080/api/admin/users', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            }
          });
          
          if (response.ok) {
            const backendUsers = await response.json();
            const reviewers = backendUsers
              .filter((user: any) => user.role.toLowerCase() === 'reviewer')
              .map((user: any) => ({
                id: user.id.toString(),
                name: user.name,
                email: user.email,
                role: user.role.toLowerCase(),
                joinedDate: new Date().toISOString(),
                status: 'active'
              }));
            setReviewers(reviewers);
            return;
          }
        }
      } catch (error) {
        console.warn('Failed to fetch reviewers from backend, using localStorage:', error);
      }
      
      // Fallback to localStorage
      setReviewers(userService.getAllUsers().filter(user => user.role === 'reviewer'));
    };
    
    fetchReviewers();
  }, []);

  const filteredPapers = papers.filter(paper => 
    paper.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    paper.authorName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPaperStatus = (paper: Paper) => {
    const paperReviews = reviews.filter(review => review.paperId === paper.id);
    if (paperReviews.length === 0) return 'unassigned';
    if (paperReviews.every(review => review.status === 'completed')) return 'completed';
    return 'assigned';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unassigned':
        return 'bg-red-100 text-red-800';
      case 'assigned':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'unassigned':
        return <AlertCircle className="h-4 w-4" />;
      case 'assigned':
        return <Clock className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const handleAssignReviewers = (paper: Paper) => {
    setSelectedPaper(paper);
    const existingReviewers = reviews
      .filter(review => review.paperId === paper.id)
      .map(review => review.reviewerId);
    setSelectedReviewers(existingReviewers);
    setShowAssignModal(true);
  };

  const handleSubmitAssignment = () => {
    if (!selectedPaper) return;

    try {
      // Remove existing assignments for this paper
      const existingReviews = reviews.filter(review => review.paperId === selectedPaper.id);
      existingReviews.forEach(review => {
        reviewService.deleteReview(review.id);
      });

      // Create new assignments
      selectedReviewers.forEach(reviewerId => {
        const newReview = reviewService.createReview({
          reviewerId,
          paperId: selectedPaper.id,
          feedback: '',
          status: 'pending',
          paperTitle: selectedPaper.title
        });
        
        // Debug logging
        console.log('Assignment Debug:', {
          reviewerId,
          reviewerIdType: typeof reviewerId,
          paperId: selectedPaper.id,
          paperIdType: typeof selectedPaper.id,
          newReviewId: newReview.id,
          createdReview: newReview
        });
      });

      // Update paper status
      paperService.updatePaper(selectedPaper.id, { status: 'under_review' });

      // Refresh data
      setPapers(paperService.getAllPapers());
      setReviews(reviewService.getAllReviews());
      setShowAssignModal(false);

      // Show success notification
      addNotification({
        type: 'success',
        title: 'Assignment Successful',
        message: `Successfully assigned ${selectedReviewers.length} reviewer(s) to "${selectedPaper.title}"`
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Assignment Failed',
        message: 'Failed to assign reviewers. Please try again.'
      });
    }
  };

  const getAssignedReviewers = (paper: Paper) => {
    return reviews
      .filter(review => review.paperId === paper.id)
      .map(review => {
        const reviewer = reviewers.find(r => r.id === review.reviewerId);
        return reviewer ? reviewer.name : 'Unknown';
      });
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Assign Reviewers</h1>
        <p className="mt-2 text-gray-600">
          Assign reviewers to submitted papers for peer review
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Papers</p>
              <p className="text-2xl font-bold text-gray-900">{papers.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Unassigned</p>
              <p className="text-2xl font-bold text-gray-900">
                {papers.filter(p => getPaperStatus(p) === 'unassigned').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">In Review</p>
              <p className="text-2xl font-bold text-gray-900">
                {papers.filter(p => getPaperStatus(p) === 'assigned').length}
              </p>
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
              <p className="text-2xl font-bold text-gray-900">
                {papers.filter(p => getPaperStatus(p) === 'completed').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search papers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Papers List */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Papers</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paper
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Author
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned Reviewers
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPapers.map((paper) => {
                const status = getPaperStatus(paper);
                const assignedReviewers = getAssignedReviewers(paper);
                
                return (
                  <tr key={paper.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <FileText className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {paper.title}
                          </div>
                          <div className="text-sm text-gray-500">
                            {paper.abstract.substring(0, 100)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {paper.authorName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(status)}
                        <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(status)}`}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {assignedReviewers.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {assignedReviewers.map((name, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400">No reviewers assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleAssignReviewers(paper)}
                        className="flex items-center px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        <UserPlus className="h-4 w-4 mr-1" />
                        Assign
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredPapers.length === 0 && (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No papers found</h3>
            <p className="text-gray-500">
              {searchTerm ? 'Try adjusting your search criteria.' : 'No papers have been submitted yet.'}
            </p>
          </div>
        )}
      </div>

      {/* Assignment Modal */}
      {showAssignModal && selectedPaper && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Assign Reviewers</h3>
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-6">
                <h4 className="text-md font-medium text-gray-900 mb-2">{selectedPaper.title}</h4>
                <p className="text-sm text-gray-600">by {selectedPaper.authorName}</p>
                <p className="text-sm text-gray-500 mt-2">{selectedPaper.abstract}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select Reviewers
                </label>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {reviewers.map((reviewer) => (
                    <label key={reviewer.id} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedReviewers.includes(reviewer.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedReviewers(prev => [...prev, reviewer.id]);
                          } else {
                            setSelectedReviewers(prev => prev.filter(id => id !== reviewer.id));
                          }
                        }}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-3 text-sm text-gray-900">{reviewer.name}</span>
                      <span className="ml-2 text-sm text-gray-500">({reviewer.email})</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitAssignment}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  Assign Reviewers
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignReviewers;
