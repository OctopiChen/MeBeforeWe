import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './ui/Button';

const Navbar: React.FC = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-surface shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center cursor-pointer"
                    >
                        <h1 className="text-2xl font-bold text-primary">MeBeforeWe</h1>
                    </div>

                    {/* User Info & Logout */}
                    <div className="flex items-center gap-4">
                        <span className="text-textSecondary">
                            歡迎, <span className="font-medium text-primary">{user?.username}</span>
                        </span>
                        <Button onClick={handleLogout} variant="ghost" size="sm">
                            登出
                        </Button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
