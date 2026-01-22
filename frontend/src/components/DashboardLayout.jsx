import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaBriefcase, FaSignOutAlt, FaBars, FaTimes, FaHome, FaUsers, 
  FaClipboardList, FaChartBar, FaUserTie, FaBuilding, FaChevronLeft, FaChevronRight ,FaUserShield
} from 'react-icons/fa';

const DashboardLayout = ({ children, title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const getNavigationItems = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          { icon: FaHome, label: 'Dashboard', path: '/admin/dashboard' },
          { icon: FaBuilding, label: 'Client Requests', path: '/admin/requests' },
          { icon: FaUsers, label: 'Clients', path: '/admin/clients' },
          { icon: FaChartBar, label: 'Analytics', path: '/admin/analytics' },
          { icon: FaUserShield, label: 'Admin Management', path: '/admin/management' }
        ];
      case 'CLIENT':
        return [
          { icon: FaHome, label: 'Dashboard', path: '/client/dashboard' },
          { icon: FaClipboardList, label: 'Jobs', path: '/client/jobs' },
          { icon: FaUsers, label: 'Applications', path: '/client/applications' },
          { icon: FaUserTie, label: 'Team', path: '/client/team' }
        ];
      case 'CANDIDATE':
        return [
          { icon: FaHome, label: 'Dashboard', path: '/candidate/dashboard' },
          { icon: FaClipboardList, label: 'Browse Jobs', path: '/candidate/jobs' },
          { icon: FaUsers, label: 'Applications', path: '/candidate/applications' },
          { icon: FaUserTie, label: 'Profile', path: '/candidate/profile' }
        ];
      default:
        return [];
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navigationItems = getNavigationItems();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 bg-white shadow-lg transform transition-all duration-300 ease-in-out lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } ${sidebarCollapsed ? 'lg:w-16' : 'lg:w-64'} w-64`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200">
          <div className={`flex items-center gap-2 text-lg font-bold gradient-text transition-all duration-300 ${
            sidebarCollapsed ? 'lg:justify-center lg:w-full' : ''
          }`}>
            <FaBriefcase className="text-xl flex-shrink-0" />
            <span className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
              HRM System
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* Desktop Collapse Toggle */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex p-2 text-slate-400 hover:text-slate-600 transition-colors"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
            </button>
            {/* Mobile Close Button */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-slate-600"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        <div className="flex flex-col h-full">
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigationItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <button
                  key={index}
                  onClick={() => navigate(item.path)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all w-full text-left group ${
                    isActive 
                      ? 'gradient-primary text-white shadow-lg' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  } ${sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''}`}
                  title={sidebarCollapsed ? item.label : ''}
                >
                  <Icon className="text-lg flex-shrink-0" />
                  <span className={`font-medium transition-all duration-300 ${
                    sidebarCollapsed ? 'lg:hidden' : ''
                  }`}>
                    {item.label}
                  </span>
                  {sidebarCollapsed && (
                    <div className="hidden lg:group-hover:block absolute left-16 bg-slate-900 text-white px-2 py-1 rounded text-sm whitespace-nowrap z-50">
                      {item.label}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-200">
            <div className={`flex items-center gap-3 mb-4 ${sidebarCollapsed ? 'lg:justify-center' : ''}`}>
              <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                {user?.name?.[0] || user?.first_name?.[0] || user?.company_name?.[0] || 'U'}
              </div>
              <div className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                <div className="font-semibold text-slate-900 text-sm">
                  {user?.name || `${user?.first_name} ${user?.last_name}` || user?.company_name || 'User'}
                </div>
                <div className="text-xs text-slate-500 capitalize">{user?.userType}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className={`flex items-center gap-3 w-full px-4 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors group ${
                sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
              }`}
              title={sidebarCollapsed ? 'Logout' : ''}
            >
              <FaSignOutAlt className="flex-shrink-0" />
              <span className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                Logout
              </span>
              {sidebarCollapsed && (
                <div className="hidden lg:group-hover:block absolute left-16 bg-slate-900 text-white px-2 py-1 rounded text-sm whitespace-nowrap z-50">
                  Logout
                </div>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'}`}>
        {/* Top bar */}
        <header className="bg-white shadow-sm border-b border-slate-200">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-slate-400 hover:text-slate-600"
              >
                <FaBars />
              </button>
              <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden sm:block text-right">
                <div className="font-semibold text-slate-900">
                  {user?.name || `${user?.first_name} ${user?.last_name}` || user?.company_name || 'User'}
                </div>
                <div className="text-sm text-slate-500 capitalize">{user?.userType}</div>
              </div>
              <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center text-white font-semibold">
                {user?.name?.[0] || user?.first_name?.[0] || user?.company_name?.[0] || 'U'}
              </div>
              <button
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-white hover:gradient-primary rounded-lg transition-all"
                title="Logout"
              >
                <FaSignOutAlt />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;