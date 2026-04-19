import { useState, useEffect } from 'react';
import api from '../api/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [scores, setScores] = useState([]);
    const [charities, setCharities] = useState([]);
    const [draws, setDraws] = useState([]);
    const [winnings, setWinnings] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [triggering, setTriggering] = useState(false);
    const [simResults, setSimResults] = useState(null);
    const [drawType, setDrawType] = useState('random');
    
    const [newCharity, setNewCharity] = useState({ name: '', description: '' });
    const [editingScore, setEditingScore] = useState(null);
    const [editValue, setEditValue] = useState('');

    const fetchData = async () => {
        try {
            const [usersRes, charitiesRes, scoresRes, drawsRes, winningsRes, analyticsRes] = await Promise.all([
                api.get('/admin/users').catch(e => ({ error: 'users', data: [] })),
                api.get('/charities').catch(e => ({ error: 'charities', data: [] })),
                api.get('/admin/scores').catch(e => ({ error: 'scores', data: [] })),
                api.get('/draws').catch(e => ({ error: 'draws', data: [] })),
                api.get('/admin/winnings').catch(e => ({ error: 'winnings', data: [] })),
                api.get('/admin/analytics').catch(e => ({ error: 'analytics', data: null }))
            ]);

            const errors = [usersRes, charitiesRes, scoresRes, drawsRes, winningsRes, analyticsRes]
                .filter(r => r.error)
                .map(r => r.error);

            if (errors.length > 0) {
                toast.error(`Failed to load: ${errors.join(', ')}`);
            }

            setUsers(usersRes.data || []);
            setCharities(charitiesRes.data || []);
            setScores(scoresRes.data || []);
            setDraws(drawsRes.data || []);
            setWinnings(winningsRes.data || []);
            setAnalytics(analyticsRes.data);
        } catch (error) {
            console.error('ADMIN FETCH ERROR:', error);
            toast.error('Critical error loading admin data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleTriggerDraw = async (isSimulation = false) => {
        if (!isSimulation && !window.confirm('Are you sure you want to PUBLISH this draw? This cannot be undone.')) return;
        
        setTriggering(true);
        try {
            const res = await api.post('/admin/draw/trigger', { isSimulation, drawType });
            if (isSimulation) {
                setSimResults(res.data.stats);
                toast.info('Simulation complete. Review results before publishing.');
            } else {
                toast.success(`Draw published! ${res.data.stats.winnersCount} winners notified.`);
                setSimResults(null);
                fetchData();
            }
        } catch (error) {
            toast.error(error.response?.data?.error || 'Operation failed');
        } finally {
            setTriggering(false);
        }
    };

    const handleAddCharity = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/charities', newCharity);
            toast.success('Charity added');
            setNewCharity({ name: '', description: '' });
            fetchData();
        } catch (error) {
            toast.error('Failed to add charity');
        }
    };

    const handleDeleteCharity = async (id) => {
        if (!window.confirm('Delete this charity?')) return;
        try {
            await api.delete(`/admin/charities/${id}`);
            toast.success('Charity deleted');
            fetchData();
        } catch (error) {
            toast.error('Failed to delete charity');
        }
    };

    const handleUpdateScore = async (id) => {
        try {
            const val = parseInt(editValue);
            if (val < 1 || val > 45) return toast.error('Score must be 1-45');
            
            await api.put(`/admin/scores/${id}`, { 
                score: val,
                date: scores.find(s => s.id === id).date 
            });
            toast.success('Score updated');
            setEditingScore(null);
            fetchData();
        } catch (error) {
            toast.error('Update failed');
        }
    };

    const handleVerifyWinning = async (id, action) => {
        try {
            await api.post(`/admin/winnings/${id}/verify`, { action });
            toast.success(`Winning ${action === 'approve' ? 'approved' : 'rejected'}`);
            fetchData();
        } catch (error) {
            toast.error('Verification failed');
        }
    };

    const handleUpdateSubscription = async (userId, status) => {
        try {
            await api.put(`/admin/users/${userId}/subscription`, { status });
            toast.success(`Subscription ${status}`);
            fetchData();
        } catch (error) {
            toast.error('Failed to update subscription');
        }
    };

    if (loading) return <div className="p-8 text-center text-white">Loading Admin Panel...</div>;

    return (
        <div className="space-y-8 pb-12">
            <div className="flex justify-between items-center border-b border-slate-800 pb-6">
                <div>
                    <h1 className="text-3xl font-bold text-white">Admin Control Center</h1>
                    <p className="text-slate-400">Manage users, scores, and global draws.</p>
                </div>
                <div className="flex gap-3">
                    <select 
                        className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 text-sm focus:outline-none focus:border-primary"
                        value={drawType}
                        onChange={(e) => setDrawType(e.target.value)}
                    >
                        <option value="random">Random Logic</option>
                        <option value="algorithmic">Weighted Logic</option>
                    </select>
                    <button 
                        onClick={() => handleTriggerDraw(true)}
                        disabled={triggering}
                        className="bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 text-white px-4 py-2 rounded-xl font-medium transition-all"
                    >
                        {triggering ? 'Running...' : 'Run Simulation'}
                    </button>
                    <button 
                        onClick={() => handleTriggerDraw(false)}
                        disabled={triggering}
                        className="bg-red-500 hover:bg-red-600 disabled:bg-slate-700 text-white px-6 py-2 rounded-xl font-bold transition-all shadow-lg shadow-red-500/20"
                    >
                        {triggering ? 'Publishing...' : 'Publish Official Draw'}
                    </button>
                </div>
            </div>

            {analytics && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-surface p-4 rounded-xl border border-slate-700/50 shadow-sm">
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Total Users</p>
                        <p className="text-xl font-bold text-white">{analytics.totalUsers}</p>
                    </div>
                    <div className="bg-surface p-4 rounded-xl border border-slate-700/50 shadow-sm">
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Total Pool</p>
                        <p className="text-xl font-bold text-primary">${analytics.totalPool.toFixed(0)}</p>
                    </div>
                    <div className="bg-surface p-4 rounded-xl border border-slate-700/50 shadow-sm">
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Charity Total</p>
                        <p className="text-xl font-bold text-green-400">${analytics.charityContribution.toFixed(0)}</p>
                    </div>
                    <div className="bg-surface p-4 rounded-xl border border-slate-700/50 shadow-sm">
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Current Rollover</p>
                        <p className="text-xl font-bold text-secondary">${analytics.currentRollover.toFixed(0)}</p>
                    </div>
                    <div className="bg-surface p-4 rounded-xl border border-slate-700/50 shadow-sm">
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Total Draws</p>
                        <p className="text-xl font-bold text-white">{analytics.totalDraws}</p>
                    </div>
                </div>
            )}

            {simResults && (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-2xl mb-8"
                >
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="text-lg font-bold text-blue-400">Simulation Results</h3>
                        <button onClick={() => setSimResults(null)} className="text-slate-500 hover:text-white">Close</button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-slate-900/50 p-3 rounded-lg">
                            <p className="text-xs text-slate-400 uppercase mb-1">Winning Numbers</p>
                            <div className="flex gap-1">
                                {simResults.winningNumbers.map(n => (
                                    <span key={n} className="bg-primary text-white text-[10px] px-1.5 py-0.5 rounded-full">{n}</span>
                                ))}
                            </div>
                        </div>
                        <div className="bg-slate-900/50 p-3 rounded-lg">
                            <p className="text-xs text-slate-400 uppercase mb-1">Total Pool</p>
                            <p className="text-lg font-bold text-white">${simResults.totalPool.toFixed(2)}</p>
                        </div>
                        <div className="bg-slate-900/50 p-3 rounded-lg">
                            <p className="text-xs text-slate-400 uppercase mb-1">Total Winners</p>
                            <p className="text-lg font-bold text-white">{simResults.winnersCount}</p>
                        </div>
                        <div className="bg-slate-900/50 p-3 rounded-lg">
                            <p className="text-xs text-slate-400 uppercase mb-1">Rollover Amount</p>
                            <p className="text-lg font-bold text-secondary">${simResults.rollover.toFixed(2)}</p>
                        </div>
                    </div>
                </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Users List */}
                <div className="bg-surface p-6 rounded-2xl border border-slate-700/50">
                    <h2 className="text-xl font-bold text-white mb-4">Registered Users ({users.length})</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-slate-500 border-b border-slate-800">
                                <tr>
                                    <th className="pb-3">Name</th>
                                    <th className="pb-3">Email</th>
                                    <th className="pb-3">Role</th>
                                    <th className="pb-3 text-right">Subscription</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {users.map(u => (
                                    <tr key={u.id} className="text-slate-300">
                                    <td className="py-3">{u.name}</td>
                                    <td className="py-3">{u.email}</td>
                                    <td className="py-3">
                                        <select 
                                            className="bg-slate-800 text-xs px-2 py-1 rounded border border-slate-700 focus:outline-none"
                                            value={u.role}
                                            disabled
                                        >
                                            <option value="user">User</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </td>
                                    <td className="py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button 
                                                onClick={() => handleUpdateSubscription(u.id, 'active')}
                                                className="text-[10px] bg-green-500/10 text-green-400 px-2 py-1 rounded hover:bg-green-500/20"
                                            >
                                                Active
                                            </button>
                                            <button 
                                                onClick={() => handleUpdateSubscription(u.id, 'inactive')}
                                                className="text-[10px] bg-red-500/10 text-red-400 px-2 py-1 rounded hover:bg-red-500/20"
                                            >
                                                Lapse
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Manage Charities */}
                <div className="bg-surface p-6 rounded-2xl border border-slate-700/50">
                    <h2 className="text-xl font-bold text-white mb-4">Manage Charities</h2>
                    <form onSubmit={handleAddCharity} className="space-y-3 mb-6">
                        <input 
                            placeholder="Charity Name" required
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white"
                            value={newCharity.name}
                            onChange={e => setNewCharity({...newCharity, name: e.target.value})}
                        />
                        <textarea 
                            placeholder="Description" required
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white h-20"
                            value={newCharity.description}
                            onChange={e => setNewCharity({...newCharity, description: e.target.value})}
                        />
                        <button className="w-full bg-primary py-2 rounded-lg font-bold">Add Charity</button>
                    </form>
                    <div className="space-y-2">
                        {charities.map(c => (
                            <div key={c.id} className="flex justify-between items-center p-3 bg-slate-900 rounded-lg border border-slate-800">
                                <span className="text-white font-medium">{c.name}</span>
                                <button onClick={() => handleDeleteCharity(c.id)} className="text-red-400 hover:text-red-500 text-sm">Delete</button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Winner Verification */}
            <div className="bg-surface p-6 rounded-2xl border border-slate-700/50">
                <h2 className="text-xl font-bold text-white mb-4">Winner Verification</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="text-slate-500 border-b border-slate-800">
                            <tr>
                                <th className="pb-3">User</th>
                                <th className="pb-3">Amount</th>
                                <th className="pb-3">Proof</th>
                                <th className="pb-3">Status</th>
                                <th className="pb-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {winnings.filter(w => w.status !== 'unclaimed').map(w => (
                                <tr key={w.id} className="text-slate-300">
                                    <td className="py-3">
                                        <p className="text-white">{w.users?.name}</p>
                                        <p className="text-xs text-slate-500">{w.users?.email}</p>
                                    </td>
                                    <td className="py-3 font-bold text-secondary">${parseFloat(w.amount).toFixed(2)}</td>
                                    <td className="py-3">
                                        {w.proof_url ? (
                                            <a href={w.proof_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">View Proof</a>
                                        ) : (
                                            <span className="text-slate-500 italic">No proof yet</span>
                                        )}
                                    </td>
                                    <td className="py-3">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                            w.status === 'paid' ? 'bg-green-500/10 text-green-500' :
                                            w.status === 'pending_verification' ? 'bg-yellow-500/10 text-yellow-500' :
                                            w.status === 'rejected' ? 'bg-red-500/10 text-red-500' :
                                            'bg-slate-500/10 text-slate-400'
                                        }`}>
                                            {w.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="py-3 text-right">
                                        {w.status === 'pending_verification' && (
                                            <div className="flex gap-2 justify-end">
                                                <button 
                                                    onClick={() => handleVerifyWinning(w.id, 'approve')}
                                                    className="bg-green-500/20 text-green-400 px-2 py-1 rounded hover:bg-green-500/30 transition-colors"
                                                >
                                                    Approve
                                                </button>
                                                <button 
                                                    onClick={() => handleVerifyWinning(w.id, 'reject')}
                                                    className="bg-red-500/20 text-red-400 px-2 py-1 rounded hover:bg-red-500/30 transition-colors"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Scores Control */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-surface p-6 rounded-2xl border border-slate-700/50">
                    <h2 className="text-xl font-bold text-white mb-4">User Scores Management</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-slate-500 border-b border-slate-800">
                                <tr>
                                    <th className="pb-3">User</th>
                                    <th className="pb-3">Score</th>
                                    <th className="pb-3">Date</th>
                                    <th className="pb-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {scores.map(s => (
                                    <tr key={s.id} className="text-slate-300">
                                        <td className="py-3">
                                            <p className="text-white">{s.users?.name}</p>
                                            <p className="text-xs text-slate-500">{s.users?.email}</p>
                                        </td>
                                        <td className="py-3">
                                            {editingScore === s.id ? (
                                                <input 
                                                    type="number" className="w-16 bg-slate-800 border border-slate-700 rounded px-2"
                                                    value={editValue} onChange={e => setEditValue(e.target.value)}
                                                />
                                            ) : (
                                                <span className="font-bold text-primary">{s.score}</span>
                                            )}
                                        </td>
                                        <td className="py-3">{new Date(s.date).toLocaleDateString()}</td>
                                        <td className="py-3 text-right">
                                            {editingScore === s.id ? (
                                                <div className="flex gap-2 justify-end">
                                                    <button onClick={() => handleUpdateScore(s.id)} className="text-green-400">Save</button>
                                                    <button onClick={() => setEditingScore(null)} className="text-slate-400">Cancel</button>
                                                </div>
                                            ) : (
                                                <button onClick={() => { setEditingScore(s.id); setEditValue(s.score); }} className="text-blue-400">Edit</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Draw History */}
                <div className="bg-surface p-6 rounded-2xl border border-slate-700/50">
                    <h2 className="text-xl font-bold text-white mb-4">Global Draw History</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-slate-500 border-b border-slate-800">
                                <tr>
                                    <th className="pb-3">Draw ID</th>
                                    <th className="pb-3">Numbers</th>
                                    <th className="pb-3">Total Pool</th>
                                    <th className="pb-3 text-right">Rollover</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {draws.map(d => (
                                    <tr key={d.id} className="text-slate-300">
                                        <td className="py-3">#{d.id}</td>
                                        <td className="py-3">
                                            <div className="flex gap-1">
                                                {d.numbers.map((n, i) => (
                                                    <span key={i} className="bg-slate-800 text-xs px-1.5 py-0.5 rounded border border-slate-700">{n}</span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="py-3">${parseFloat(d.total_pool || 0).toFixed(2)}</td>
                                        <td className="py-3 text-right text-secondary">${parseFloat(d.rollover_pool || 0).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
