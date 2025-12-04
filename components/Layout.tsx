
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Calculator, LayoutDashboard, Menu, X } from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  const NavItem = ({ path, icon: Icon, label }: { path: string; icon: any; label: string }) => {
    const isActive = location.pathname === path;
    return (
      <button
        onClick={() => {
          navigate(path);
          setIsMobileMenuOpen(false);
        }}
        className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm font-medium ${
          isActive 
            ? 'bg-primary-light text-primary' 
            : 'text-text-muted hover:text-primary hover:bg-gray-50'
        }`}
      >
        <Icon size={18} />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg font-sans">
      {/* Fixed Navbar */}
      <header className="fixed top-0 w-full z-50 bg-bg-paper border-b border-gray-200 shadow-sm h-16">
        <div className="container mx-auto px-4 h-full flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="bg-primary text-white p-1.5 rounded-lg">
              <Calculator size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-text-main">
              Sapata<span className="text-primary">Calc</span> Pro
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-6">
            <NavItem path="/dashboard" icon={LayoutDashboard} label="Dashboard" />
            <NavItem path="/new-calculation" icon={Calculator} label="Novo Cálculo" />
            
            <div className="h-6 w-px bg-gray-200 mx-2"></div>
            
            <div className="flex items-center space-x-4">
              {user && <span className="text-xs text-text-muted font-mono">{user.email}</span>}
              <button 
                onClick={handleLogout}
                className="flex items-center space-x-1 text-text-muted hover:text-red-600 transition-colors text-sm font-medium"
              >
                <LogOut size={18} />
                <span>Sair</span>
              </button>
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-text-main"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Nav Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 w-full bg-bg-paper border-b border-gray-200 p-4 space-y-2 shadow-lg">
             <NavItem path="/dashboard" icon={LayoutDashboard} label="Dashboard" />
             <NavItem path="/new-calculation" icon={Calculator} label="Novo Cálculo" />
             <div className="border-t border-gray-100 my-2 pt-2">
                <button 
                    onClick={handleLogout}
                    className="flex w-full items-center space-x-2 px-3 py-2 text-text-muted hover:text-red-600"
                >
                    <LogOut size={18} />
                    <span>Sair</span>
                </button>
             </div>
          </div>
        )}
      </header>

      {/* Main Content - Added top padding for fixed header */}
      <main className="flex-grow container mx-auto px-4 py-8 pt-24 sm:px-6 lg:px-8 max-w-7xl">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto py-6">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-text-muted">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <Calculator size={16} />
            <span>&copy; {new Date().getFullYear()} SapataCalc Pro</span>
          </div>
          <div className="flex space-x-6">
            <span>Versão 2.1.0</span>
            <span className="hidden md:inline">•</span>
            <span>Engenharia Estrutural</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
