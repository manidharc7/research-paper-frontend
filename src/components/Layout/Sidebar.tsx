import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Home, 
  Upload, 
  FileText, 
  Users, 
  Settings, 
  CheckSquare,
  UserPlus
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  const getMenuItems = () => {
    switch (user?.role) {
      case 'admin':
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: Users, label: 'Manage Users', path: '/admin/users' },
          { icon: FileText, label: 'All Papers', path: '/admin/papers' },
          { icon: UserPlus, label: 'Assign Reviewers', path: '/admin/assign' },
          { icon: Settings, label: 'Settings', path: '/settings' },
        ];
      case 'reviewer':
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: FileText, label: 'Assigned Papers', path: '/reviewer/papers' },
          { icon: CheckSquare, label: 'My Reviews', path: '/reviewer/reviews' },
          { icon: Settings, label: 'Settings', path: '/settings' },
        ];
      default: // author
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: Upload, label: 'Submit Paper', path: '/author/submit' },
          { icon: FileText, label: 'My Papers', path: '/author/papers' },
          { icon: Settings, label: 'Settings', path: '/settings' },
        ];
    }
  };

  const menuItems = getMenuItems();

  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 min-h-screen">
      <nav className="mt-8 px-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border-blue-200'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;