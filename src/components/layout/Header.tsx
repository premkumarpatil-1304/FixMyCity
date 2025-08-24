import { Button } from '@/components/ui/button';
import { LogOut, User, Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="border-b bg-card shadow-civic-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-hero rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">CI</span>
          </div>
          <span className="font-semibold text-xl">Civic Ideas</span>
        </Link>

        <nav className="flex items-center space-x-4">
          {user ? (
            <>
              <Link to="/ideas">
                <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                  Browse Ideas
                </Button>
              </Link>
              <Link to="/submit">
                <Button className="bg-gradient-accent hover:bg-accent-hover text-accent-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Submit Idea
                </Button>
              </Link>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>{user.full_name}</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/register">
                <Button className="bg-gradient-hero hover:bg-primary-hover">Register</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};