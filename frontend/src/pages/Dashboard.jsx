import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const { user, setUser } = useAuth();
    const [scores, setScores] = useState([]);
    const [winnings, setWinnings] = useState([]);
    const [draws, setDraws] = useState([]);
    const [charities, setCharities] = useState([]);
    const [newScore, setNewScore] = useState('');
    const [scoreDate, setScoreDate] = useState('');
    const [loading, setLoading] = useState(true);
    
    const [isEditingCharity, setIsEditingCharity] = useState(false);
    const [editCharity, setEditCharity] = useState({ charity_id: user.charity_id, charity_percentage: user.charity_percentage });

    const fetchData = async () => {
        try {
            const [scoresRes, winningsRes, drawsRes, charitiesRes] = await Promise.all([
                api.get('/scores'),
                api.get('/winnings'),
                api.get('/draws'),
                api.get('/charities')
            ]);
            setScores(scoresRes.data);
            setWinnings(winningsRes.data);
            setDraws(drawsRes.data);
            setCharities(charitiesRes.data);
            setEditCharity({ charity_id: user.charity_id, charity_percentage: user.charity_percentage });
        } catch (error) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        setScoreDate(new Date().toISOString().split('T')[0]);
    }, []);

    const handleUpdateCharity = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put('/user/charity', editCharity);
            toast.success('Charity settings updated');
            setIsEditingCharity(false);
            // Update local user state
            setUser({ ...user, ...res.data });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Update failed');
        }
    };

    const handleAddScore = async (e) => {
        e.preventDefault();
        try {
            await api.post('/scores', { score_value: parseInt(newScore), date: scoreDate });
            toast.success('Score added successfully');
            setNewScore('');
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to add score');
        }
    };

    const totalWinnings = winnings.reduce((acc, w) => acc + parseFloat(w.amount), 0).toFixed(2);
    const recentActivity = [...scores.map(s => ({ ...s, type: 'score' })), ...winnings.map(w => ({ ...w, type: 'winning' }))].sort((a, b) => new Date(b.created_at || b.date) - new Date(a.created_at || a.date)).slice(0, 5);

    return (
        <div className="space-y-6">
            {/* Header / Welcome */}
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6"
            >
                <div>
                    <h1 className="text-3xl font-bold text-white">Welcome, {user.name || user.email.split('@')[0]}!</h1>
                    <p className="text-slate-400">Here's your summary for today.</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 text-center min-w-[120px]">
                        <p className="text-xs text-slate-500 uppercase font-semibold">Total Draws</p>
                        <p className="text-xl font-bold text-white">{draws.length}</p>
                    </div>
                    <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 text-center min-w-[120px]">
                        <p className="text-xs text-slate-500 uppercase font-semibold">Total Winnings</p>
                        <p className="text-xl font-bold text-secondary">${totalWinnings}</p>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Profile Card */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-surface p-6 rounded-2xl border border-slate-700/50 shadow-sm col-span-1"
                >
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-white">Profile Overview</h2>
                        <button 
                            onClick={() => setIsEditingCharity(!isEditingCharity)}
                            className="text-xs text-primary hover:text-blue-400 font-medium"
                        >
                            {isEditingCharity ? 'Cancel' : 'Edit Charity'}
                        </button>
                    </div>

                    {isEditingCharity ? (
                        <form onSubmit={handleUpdateCharity} className="space-y-4">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Select Charity</label>
                                <select 
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                                    value={editCharity.charity_id}
                                    onChange={(e) => setEditCharity({ ...editCharity, charity_id: e.target.value })}
                                >
                                    {charities.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Contribution (%)</label>
                                <input 
                                    type="number" min="10" max="100"
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                                    value={editCharity.charity_percentage}
                                    onChange={(e) => setEditCharity({ ...editCharity, charity_percentage: parseInt(e.target.value) })}
                                />
                            </div>
                            <button type="submit" className="w-full bg-primary py-2 rounded-lg text-sm font-bold">Save Changes</button>
                        </form>
                    ) : (
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between border-b border-slate-800 pb-2">
                                <span className="text-slate-400">Email</span>
                                <span className="text-white font-medium">{user.email}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-800 pb-2">
                                <span className="text-slate-400">Subscription</span>
                                <div className="flex flex-col items-end">
                                    <span className="text-secondary font-medium tracking-wide uppercase text-[10px] px-2 py-1 bg-secondary/10 rounded-full">
                                        {user.subscription?.status || 'Active'}
                                    </span>
                                    <span className="text-[10px] text-slate-500 mt-1">
                                        {user.plan_type === 'yearly' ? 'Yearly Plan' : 'Monthly Plan'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between border-b border-slate-800 pb-2">
                                <span className="text-slate-400">Charity Support</span>
                                <span className="text-white font-medium">
                                    {charities.find(c => c.id === user.charity_id)?.name || 'None selected'}
                                </span>
                            </div>
                            <div className="flex justify-between pb-2">
                                <span className="text-slate-400">Contribution</span>
                                <span className="text-primary font-bold">{user.charity_percentage}%</span>
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Add Score Card */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-surface p-6 rounded-2xl border border-slate-700/50 shadow-sm col-span-1 md:col-span-2"
                >
                    <h2 className="text-xl font-semibold mb-4 text-white">Add New Score</h2>
                    <form onSubmit={handleAddScore} className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <label className="block text-xs text-slate-400 mb-1">Score (1-45)</label>
                            <input 
                                type="number" 
                                min="1" max="45" required
                                value={newScore}
                                onChange={(e) => setNewScore(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-primary focus:outline-none"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs text-slate-400 mb-1">Date</label>
                            <input 
                                type="date" required
                                value={scoreDate}
                                onChange={(e) => setScoreDate(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-primary focus:outline-none [color-scheme:dark]"
                            />
                        </div>
                        <div className="flex items-end">
                            <button type="submit" className="w-full sm:w-auto bg-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-lg transition-colors font-medium">
                                Submit Score
                            </button>
                        </div>
                    </form>
                    <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-800">Note: Only your latest 5 scores are kept for draw inclusion.</p>
                </motion.div>
            </div>

            {/* Scores History */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-surface p-6 rounded-2xl border border-slate-700/50 shadow-sm"
            >
                 <h2 className="text-xl font-semibold mb-6 text-white flex items-center justify-between">
                    Recent Scores
                    <span className="text-xs font-normal text-slate-400 bg-slate-800 px-3 py-1 rounded-full">{scores.length}/5 Kept</span>
                 </h2>
                 {loading ? (
                     <div className="animate-pulse h-20 bg-slate-800 rounded-lg"></div>
                 ) : scores.length === 0 ? (
                     <div className="text-center py-10 border-2 border-dashed border-slate-700 rounded-xl">
                         <p className="text-slate-400">No scores recorded yet. Add your first score above.</p>
                     </div>
                 ) : (
                     <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-slate-400 text-sm border-b border-slate-800">
                                    <th className="font-medium pb-3 pl-4">Date</th>
                                    <th className="font-medium pb-3 text-right pr-4">Score Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                                {scores.map((score, idx) => (
                                    <tr key={score.id} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="py-4 pl-4 text-slate-300">
                                            {new Date(score.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'})}
                                        </td>
                                        <td className="py-4 text-right pr-4">
                                            <span className="inline-block bg-slate-800 text-primary font-bold px-4 py-1.5 rounded-full">
                                                {score.score}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                     </div>
                 )}
            </motion.div>

            {/* Winnings Summary */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-surface p-6 rounded-2xl border border-slate-700/50 shadow-sm"
            >
                 <h2 className="text-xl font-semibold mb-6 text-white">Winnings Summary</h2>
                 {winnings.length === 0 ? (
                     <div className="text-center py-10 border-2 border-dashed border-slate-700 rounded-xl">
                         <p className="text-slate-400">No winnings yet. Participate in draws to see your results here.</p>
                     </div>
                 ) : (
                     <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-slate-400 text-sm border-b border-slate-800">
                                    <th className="font-medium pb-3 pl-4">Draw Date</th>
                                    <th className="font-medium pb-3">Matches</th>
                                    <th className="font-medium pb-3 text-right pr-4">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                                {winnings.map((w, idx) => (
                                    <tr key={w.id} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="py-4 pl-4 text-slate-300">
                                            {new Date(w.draw_date).toLocaleDateString()}
                                        </td>
                                        <td className="py-4 text-slate-300">
                                            {w.match_count} Matches
                                        </td>
                                        <td className="py-4 text-right pr-4 text-secondary font-bold">
                                            ${parseFloat(w.amount).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                     </div>
                 )}
            </motion.div>
            {/* Recent Activity */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-surface p-6 rounded-2xl border border-slate-700/50 shadow-sm"
            >
                <h2 className="text-xl font-semibold mb-6 text-white">Recent Activity</h2>
                <div className="space-y-4">
                    {recentActivity.length === 0 ? (
                        <p className="text-slate-500 text-center py-4">No recent activity</p>
                    ) : (
                        recentActivity.map((activity, idx) => (
                            <div key={idx} className="flex items-center gap-4 p-3 bg-slate-900/50 rounded-xl border border-slate-800">
                                <div className={`p-2 rounded-lg ${activity.type === 'score' ? 'bg-primary/20 text-primary' : 'bg-secondary/20 text-secondary'}`}>
                                    {activity.type === 'score' ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </div>
                                <div className="flex-grow">
                                    <p className="text-sm text-white font-medium">
                                        {activity.type === 'score' ? `Added score: ${activity.score}` : `Won $${parseFloat(activity.amount).toFixed(2)} (${activity.match_type})`}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {new Date(activity.created_at || activity.date).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default Dashboard;
