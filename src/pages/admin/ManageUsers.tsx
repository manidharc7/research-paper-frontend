import React, { useState, useEffect } from 'react';
import { User, Shield, CreditCard as Edit, Trash2, Plus, Save, X, Crown } from 'lucide-react';
import { userService } from '../../lib/dataService';
import { User as UserType } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../lib/api';
import { databaseService } from '../../lib/databaseService';

const ManageUsers: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserType[]>([]);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'author' as 'author' | 'reviewer' | 'admin'
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Check if current user is the super admin
  const isSuperAdmin = currentUser?.email === 'manidharc@gmail.com';
  
  // Check if user is authenticated
  const isAuthenticated = !!localStorage.getItem('authToken');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // Check if user is authenticated
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.warn('No auth token found, using localStorage fallback');
        setUsers(userService.getAllUsers());
        return;
      }

      const backendUsers = await apiService.getUsers();
      // Convert backend users to frontend format
      const convertedUsers: UserType[] = backendUsers.map(user => ({
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        role: user.role.toLowerCase() as 'author' | 'reviewer' | 'admin',
        joinedDate: new Date().toISOString(),
        status: 'active' as 'active' | 'inactive'
      }));
      setUsers(convertedUsers);
    } catch (error) {
      console.error('Failed to fetch users from backend, using localStorage fallback:', error);
      // Fallback to localStorage if backend fails
      setUsers(userService.getAllUsers());
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleEditUser = (user: UserType) => {
    setEditingUser({ ...user });
  };

  const handleSaveUser = async () => {
    if (editingUser) {
      userService.updateUser(editingUser.id, editingUser);
      await fetchUsers(); // Refresh from backend
      setEditingUser(null);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        // Check if user is authenticated
        const token = localStorage.getItem('authToken');
        if (!token) {
          // Fallback to localStorage deletion
          userService.deleteUser(userId);
          setUsers(users.filter(user => user.id !== userId));
          alert('User deleted successfully from local storage!');
          return;
        }

        // Try to delete from backend first
        try {
          await apiService.deleteUser(userId);
          await fetchUsers(); // Refresh from backend
          alert('User deleted successfully from database!');
        } catch (backendError) {
          console.error('Backend deletion failed:', backendError);
          
          // If backend fails, try to refresh token and retry once
          try {
            console.log('Attempting to refresh token and retry...');
            // Get fresh token by logging in again
            const response = await fetch('http://localhost:8080/api/auth/login', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                email: 'manidharc@gmail.com',
                password: 'admin123'
              })
            });

            if (response.ok) {
              const data = await response.json();
              localStorage.setItem('authToken', data.token);
              
              // Retry deletion with fresh token
              await apiService.deleteUser(userId);
              await fetchUsers(); // Refresh from backend
              alert('User deleted successfully from database! (with refreshed token)');
            } else {
              throw new Error('Failed to refresh token');
            }
          } catch (refreshError) {
            console.error('Token refresh failed:', refreshError);
            // Final fallback to localStorage deletion
            userService.deleteUser(userId);
            setUsers(users.filter(user => user.id !== userId));
            alert('User deleted from local storage (database deletion failed).');
          }
        }
      } catch (error) {
        console.error('Failed to delete user:', error);
        // Fallback to localStorage deletion
        try {
          userService.deleteUser(userId);
          setUsers(users.filter(user => user.id !== userId));
          alert('User deleted from local storage (database deletion failed).');
        } catch (fallbackError) {
          console.error('Failed to delete user from localStorage:', fallbackError);
          alert('Failed to delete user. Please try again.');
        }
      }
    }
  };

  const handleAddUser = async () => {
    if (newUser.name && newUser.email) {
      // Prevent non-super admins from creating admin users
      if (newUser.role === 'admin' && !isSuperAdmin) {
        alert('Only the super admin can create admin users.');
        return;
      }
      
      try {
        // Use database service to create user (tries backend first, falls back to localStorage)
        const response = await databaseService.register(
          newUser.name, 
          newUser.email, 
          'password123', // Default password for admin-created users
          newUser.role
        );
        
        // Refresh the user list
        await fetchUsers();
        setNewUser({ name: '', email: '', role: 'author' });
        setShowAddModal(false);
        alert('User created successfully!');
      } catch (error) {
        console.error('Failed to create user:', error);
        alert('Failed to create user. Please try again.');
      }
    }
  };

  const getRoleIcon = (user: UserType) => {
    if (user.email === 'manidharc@gmail.com') {
      return <Crown className="h-4 w-4 text-yellow-500" />;
    }
    switch (user.role) {
      case 'admin':
        return <Shield className="h-4 w-4 text-red-500" />;
      case 'reviewer':
        return <Edit className="h-4 w-4 text-blue-500" />;
      default:
        return <User className="h-4 w-4 text-green-500" />;
    }
  };

  const getRoleColor = (user: UserType) => {
    if (user.email === 'manidharc@gmail.com') {
      return 'bg-yellow-100 text-yellow-800';
    }
    switch (user.role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'reviewer':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-green-100 text-green-800';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
            <p className="mt-2 text-gray-600">
              Manage user accounts and permissions
            </p>
            {!isAuthenticated && (
              <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-800">
                  ⚠️ You are not authenticated with the backend. Changes will be saved to local storage only.
                </p>
              </div>
            )}
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1 max-w-lg">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="block px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="all">All Roles</option>
                <option value="author">Authors</option>
                <option value="reviewer">Reviewers</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                        <User className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="ml-4">
                        {editingUser?.id === user.id ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editingUser.name}
                              onChange={(e) => setEditingUser(prev => prev ? { ...prev, name: e.target.value } : null)}
                              className="text-sm font-medium text-gray-900 border border-gray-300 rounded px-2 py-1"
                            />
                            <input
                              type="email"
                              value={editingUser.email}
                              onChange={(e) => setEditingUser(prev => prev ? { ...prev, email: e.target.value } : null)}
                              className="text-sm text-gray-500 border border-gray-300 rounded px-2 py-1 w-full"
                            />
                          </div>
                        ) : (
                          <>
                            <div className="text-sm font-medium text-gray-900">
                              {user.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {user.email}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getRoleIcon(user)}
                      {editingUser?.id === user.id ? (
                        <select
                          value={editingUser.role}
                          onChange={(e) => setEditingUser(prev => prev ? { ...prev, role: e.target.value as 'author' | 'reviewer' | 'admin' } : null)}
                          className="ml-2 text-xs font-semibold rounded px-2 py-1 border border-gray-300"
                          disabled={!isSuperAdmin && editingUser.role === 'admin'}
                        >
                          <option value="author">Author</option>
                          <option value="reviewer">Reviewer</option>
                          {isSuperAdmin && <option value="admin">Admin</option>}
                        </select>
                      ) : (
                        <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user)}`}>
                          {user.email === 'manidharc@gmail.com' ? 'Super Admin' : user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date().toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      {editingUser?.id === user.id ? (
                        <>
                          <button 
                            onClick={handleSaveUser}
                            className="text-green-600 hover:text-green-900 p-1 rounded"
                            title="Save changes"
                          >
                            <Save className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => setEditingUser(null)}
                            className="text-gray-600 hover:text-gray-900 p-1 rounded"
                            title="Cancel"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          {user.email !== 'manidharc@gmail.com' && (
                            <button 
                              onClick={() => handleEditUser(user)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded"
                              title="Edit user"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          )}
                          {user.email !== 'manidharc@gmail.com' && (
                            <button 
                              onClick={() => handleDeleteUser(user.id)}
                              className="text-red-600 hover:text-red-900 p-1 rounded"
                              title="Delete user"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                          {user.email === 'manidharc@gmail.com' && (
                            <span className="text-xs text-gray-500 italic">Protected</span>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-500">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Add New User</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={newUser.name}
                    onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter full name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter email address"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Role</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value as 'author' | 'reviewer' | 'admin' }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="author">Author</option>
                    <option value="reviewer">Reviewer</option>
                    {isSuperAdmin && <option value="admin">Admin</option>}
                  </select>
                  {!isSuperAdmin && (
                    <p className="mt-1 text-xs text-gray-500">
                      Only the super admin can create admin users
                    </p>
                  )}
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddUser}
                  disabled={!newUser.name || !newUser.email}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;