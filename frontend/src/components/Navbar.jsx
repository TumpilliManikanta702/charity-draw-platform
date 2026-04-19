import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiUser } from 'react-icons/fi';
import { motion } from 'framer-motion';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <motion.nav 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-surface border-b border-slate-700 p-4 sticky top-0 z-50"
        >
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <Link to={user ? "/dashboard" : "/"} className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    HopeDraw
                </Link>

                <div className="flex items-center gap-6">
                    {user && <Link to="/dashboard" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Dashboard</Link>}
                    <Link to="/charities" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Charities</Link>
                    {user && (
                        <>
                            <Link to="/draws" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Monthly Draw</Link>
                            <Link to="/winnings" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Winnings</Link>
                        </>
                    )}
                    {user?.role === 'admin' && (
                        <Link to="/admin" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Admin</Link>
                    )}
                    
                    <div className="flex items-center gap-4 border-l border-slate-700 pl-6 ml-2">
                        {user ? (
                            <>
                                <div className="flex items-center gap-2 text-sm text-slate-300">
                                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-primary">
                                        <FiUser />
                                    </div>
                                    <span className="hidden sm:inline">{user.name || user.email.split('@')[0]}</span>
                                </div>
                                <button 
                                    onClick={handleLogout}
                                    className="text-slate-400 hover:text-red-400 transition-colors"
                                    title="Logout"
                                >
                                    <FiLogOut size={18} />
                                </button>
                            </>
                        ) : (
                            <div className="flex gap-4">
                                <Link to="/login" className="text-slate-300 hover:text-white text-sm font-medium">Login</Link>
                                <Link to="/signup" className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all">Sign Up</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </motion.nav>
    );
};

export default Navbar;
