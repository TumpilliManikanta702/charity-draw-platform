import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import api from '../api/api';

const Signup = () => {
    const [formData, setFormData] = useState({ 
        name: '', 
        email: '', 
        password: '', 
        charity_id: '', 
        charity_percentage: 10,
        plan_type: 'monthly' 
    });
    const [charities, setCharities] = useState([]);
    const { register } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCharities = async () => {
            try {
                const res = await api.get('/charities');
                setCharities(res.data);
                if (res.data.length > 0) {
                    setFormData(prev => ({ ...prev, charity_id: res.data[0].id }));
                }
            } catch (error) {
                console.error('Failed to load charities');
            }
        };
        fetchCharities();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(formData);
            toast.success('Account created successfully');
            navigate('/');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Signup failed');
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[85vh]">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-surface p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-700/50"
            >
                 <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">Join HopeDraw</h1>
                    <p className="text-slate-400 text-sm">Create an account and support a cause</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                        <input 
                            type="text"
                            required
                            placeholder="John Doe"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                        <input 
                            type="email"
                            required
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                        <input 
                            type="password"
                            required
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Select Charity</label>
                        <select 
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.charity_id}
                            onChange={(e) => setFormData({ ...formData, charity_id: e.target.value })}
                        >
                            {charities.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Contribution Percentage (%)</label>
                        <input 
                            type="number"
                            min="10"
                            max="100"
                            required
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.charity_percentage}
                            onChange={(e) => setFormData({ ...formData, charity_percentage: e.target.value })}
                        />
                        <p className="text-xs text-slate-500 mt-1">Minimum 10%</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Subscription Plan</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, plan_type: 'monthly' })}
                                className={`py-2 px-4 rounded-lg border text-sm font-medium transition-all ${
                                    formData.plan_type === 'monthly' 
                                    ? 'bg-primary border-primary text-white' 
                                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                                }`}
                            >
                                Monthly ($10)
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, plan_type: 'yearly' })}
                                className={`py-2 px-4 rounded-lg border text-sm font-medium transition-all ${
                                    formData.plan_type === 'yearly' 
                                    ? 'bg-primary border-primary text-white' 
                                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                                }`}
                            >
                                Yearly ($100)
                            </button>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1 text-center">Yearly plan saves 17%</p>
                    </div>

                    <button 
                        type="submit"
                        className="w-full bg-primary hover:bg-blue-600 text-white font-medium py-2.5 rounded-lg transition-colors mt-4"
                    >
                        Create Account
                    </button>
                </form>

                 <p className="mt-6 text-center text-sm text-slate-400">
                    Already have an account? <Link to="/login" className="text-primary hover:text-blue-400 font-medium">Sign in</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Signup;
