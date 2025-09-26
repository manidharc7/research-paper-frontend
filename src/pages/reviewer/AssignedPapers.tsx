import React, { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, Eye, MessageSquare, Star, AlertCircle } from 'lucide-react';
import { Paper, Review } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { paperService, reviewService, statsService } from '../../lib/dataService';

const AssignedPapers: React.FC = () => {
  const { user } = useAuth();
  const [assignedPapers, setAssignedPapers] = useState<Paper[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState({
    assigned: 0,
    completed: 0,
    pending: 0
  });
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    feedback: '',
    rating: 5
  });

  useEffect(() => {
    if (user) {
      // Get papers assigned to this reviewer
      const allPapers = paperService.getAllPapers();
      const reviewerReviews = reviewService.getReviewsByReviewer(user.id);
      const assignedPaperIds = reviewerReviews.map(review => review.paperId);
      const papers = allPapers.filter(paper => assignedPaperIds.includes(String(paper.id)));
      
      // Debug logging
      console.log('AssignedPapers Debug:', {
        userId: user.id,
        userIdType: typeof user.id,
        allPapersCount: allPapers.length,
        reviewerReviewsCount: reviewerReviews.length,
        assignedPaperIds: assignedPaperIds,
        assignedPapersCount: papers.length,
        reviewerReviews: reviewerReviews.map(r => ({
          id: r.id,
          reviewerId: r.reviewerId,
          reviewerIdType: typeof r.reviewerId,
          paperId: r.paperId,
          status: r.status
        }))
      });
      
      setAssignedPapers(papers);
      setReviews(reviewerReviews);
      setStats(statsService.getReviewerStats(user.id));
    }
  }, [user]);

  const handleStartReview = (paper: Paper) => {
    setSelectedPaper(paper);
    setShowReviewModal(true);
    
    // Check if review already exists
    const existingReview = reviews.find(r => r.paperId === paper.id);
    if (existingReview) {
      setReviewForm({
        feedback: existingReview.feedback,
        rating: 5 // Default rating, in real app this would be stored
      });
    } else {
      setReviewForm({ feedback: '', rating: 5 });
    }
  };

  const handleSubmitReview = () => {
    if (!selectedPaper || !user) {
      console.error('Missing selectedPaper or user');
      return;
    }
    
    if (!reviewForm.feedback.trim()) {
      console.error('No feedback provided');
      alert('Please provide feedback before submitting');
      return;
    }
    
    console.log('Submitting review:', {
      selectedPaper: selectedPaper.id,
      userId: user.id,
      feedback: reviewForm.feedback,
      rating: reviewForm.rating
    });
    
    try {
      const existingReview = reviews.find(r => r.paperId === selectedPaper.id);
      console.log('Existing review found:', existingReview);
      
      if (existingReview) {
        // Update existing review
        console.log('Updating existing review:', existingReview.id);
        const updatedReview = reviewService.updateReview(existingReview.id, {
          feedback: reviewForm.feedback,
          status: 'completed'
        });
        
        console.log('Updated review result:', updatedReview);
        if (!updatedReview) {
          throw new Error('Failed to update review');
        }
      } else {
        // Create new review
        console.log('Creating new review with data:', {
          reviewerId: user.id,
          paperId: selectedPaper.id,
          feedback: reviewForm.feedback,
          status: 'completed',
          paperTitle: selectedPaper.title
        });
        
        const newReview = reviewService.createReview({
          reviewerId: user.id,
          paperId: selectedPaper.id,
          feedback: reviewForm.feedback,
          status: 'completed',
          paperTitle: selectedPaper.title
        });
        
        console.log('Created review result:', newReview);
        if (!newReview) {
          throw new Error('Failed to create review');
        }
      }
      
      // Update paper status
      console.log('Updating paper status to approved for paper:', selectedPaper.id);
      const updatedPaper = paperService.updatePaper(selectedPaper.id, { status: 'approved' });
      
      console.log('Updated paper result:', updatedPaper);
      if (!updatedPaper) {
        throw new Error('Failed to update paper status');
      }
      
      // Refresh data
      const allPapers = paperService.getAllPapers();
      const reviewerReviews = reviewService.getReviewsByReviewer(user.id);
      const assignedPaperIds = reviewerReviews.map(review => review.paperId);
      const papers = allPapers.filter(paper => assignedPaperIds.includes(String(paper.id)));
      
      console.log('Refreshed data:', {
        allPapersCount: allPapers.length,
        reviewerReviewsCount: reviewerReviews.length,
        assignedPapersCount: papers.length
      });
      
      setAssignedPapers(papers);
      setReviews(reviewerReviews);
      setStats(statsService.getReviewerStats(user.id));
      setShowReviewModal(false);
      
      // Reset form
      setReviewForm({ feedback: '', rating: 5 });
      
      // Show success message
      alert('Review submitted successfully!');
      
    } catch (error) {
      console.error('Review submission failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Failed to submit review: ${errorMessage}`);
      return; // Don't proceed with UI updates if there was an error
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Assigned Papers</h1>
        <p className="mt-2 text-gray-600">
          Papers assigned to you for peer review
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Assigned</p>
              <p className="text-2xl font-bold text-gray-900">{stats.assigned}</p>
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
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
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
              <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {assignedPapers.map((paper) => {
          const review = reviews.find(r => r.paperId === paper.id);
          const isCompleted = review?.status === 'completed';
          
          return (
          <div key={paper.id} className="bg-white shadow rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {paper.title}
                </h3>
                <p className="text-gray-600 mb-4 leading-relaxed">
                  {paper.abstract}
                </p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500">
                  <div>
                    <span className="font-medium">Author:</span>
                    <br />
                    {paper.authorName}
                  </div>
                  <div>
                    <span className="font-medium">Submitted:</span>
                    <br />
                    {paper.submittedAt ? new Date(paper.submittedAt).toLocaleDateString() : '-'}
                  </div>
                  <div>
                    <span className="font-medium">Status:</span>
                    <br />
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      isCompleted 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {isCompleted ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Completed
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3 mr-1" />
                          Under Review
                        </>
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Deadline:</span>
                    <br />
                    {paper.submittedAt ? new Date(new Date(paper.submittedAt).getTime() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString() : '-'}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex flex-wrap gap-3">
              <button className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Eye className="h-4 w-4 mr-2" />
                View Paper
              </button>
              <button 
                onClick={() => handleStartReview(paper)}
                className={`flex items-center px-4 py-2 text-white text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  isCompleted
                    ? 'bg-gray-600 hover:bg-gray-700 focus:ring-gray-500'
                    : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                }`}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                {isCompleted ? 'Edit Review' : 'Start Review'}
              </button>
              <button className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                Download PDF
              </button>
            </div>
          </div>
          );
        })}
      </div>

      {assignedPapers.length === 0 && (
        <div className="bg-white shadow rounded-lg p-12 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No papers assigned</h3>
          <p className="text-gray-500">
            You don't have any papers assigned for review at the moment.
          </p>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedPaper && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Review Paper</h3>
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <AlertCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-6">
                <h4 className="text-md font-medium text-gray-900 mb-2">{selectedPaper.title}</h4>
                <p className="text-sm text-gray-600">{selectedPaper.abstract}</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rating (1-5 stars)
                  </label>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => setReviewForm(prev => ({ ...prev, rating }))}
                        className={`p-1 ${
                          rating <= reviewForm.rating 
                            ? 'text-yellow-400' 
                            : 'text-gray-300'
                        }`}
                      >
                        <Star className="h-6 w-6 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Feedback *
                  </label>
                  <textarea
                    rows={6}
                    value={reviewForm.feedback}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, feedback: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Provide detailed feedback on the paper..."
                  />
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitReview}
                  disabled={!reviewForm.feedback.trim()}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit Review
                </button>
                {!reviewForm.feedback.trim() && (
                  <p className="text-sm text-red-600 mt-2">Please provide feedback before submitting</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignedPapers;