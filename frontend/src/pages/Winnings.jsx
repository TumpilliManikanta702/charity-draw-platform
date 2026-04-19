import { useState, useEffect } from 'react';
import api from '../api/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const Winnings = () => {
    const [winnings, setWinnings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchWinnings = async () => {
        try {
            const res = await api.get('/winnings');
            setWinnings(res.data);
        } catch (error) {
            toast.error('Failed to load winnings history');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWinnings();
    }, []);

    const handleClaim = async (id) => {
        const proofUrl = window.prompt('Please enter the URL of your score screenshot for verification:');
        if (!proofUrl) return;

        try {
            await api.post(`/winnings/${id}/claim`, { proof_url: proofUrl });
            toast.success('Claim submitted! Awaiting admin verification.');
            fetchWinnings();
        } catch (error) {
            toast.error('Failed to submit claim');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4">
                <h1 className="text-3xl font-bold text-white mb-2">Winnings History</h1>
                <p className="text-slate-400">Review all your prize claims and draw matches.</p>
            </div>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-surface rounded-2xl border border-slate-700/50 overflow-hidden shadow-sm"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800">
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">ID</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Match Type</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {winnings.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                                        No winnings recorded yet. Keep playing to win!
                                    </td>
                                </tr>
                            ) : (
                                winnings.map((win) => (
                                    <tr key={win.id} className="hover:bg-slate-900/50 transition-colors">
                                        <td className="px-6 py-4 text-white font-medium">#{win.id}</td>
                                        <td className="px-6 py-4">
                                            <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-xs font-semibold">
                                                {win.match_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-secondary font-bold">${parseFloat(win.amount).toFixed(2)}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex flex-col items-end gap-2">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                                                    win.status === 'paid' ? 'bg-green-500/10 text-green-500' :
                                                    win.status === 'pending_verification' ? 'bg-yellow-500/10 text-yellow-500' :
                                                    win.status === 'pending_claim' ? 'bg-blue-500/10 text-blue-500' :
                                                    'bg-slate-500/10 text-slate-400'
                                                }`}>
                                                    {win.status.replace('_', ' ')}
                                                </span>
                                                {win.status === 'pending_claim' && (
                                                    <button 
                                                        onClick={() => handleClaim(win.id)}
                                                        className="text-xs font-bold text-primary hover:text-blue-400 underline"
                                                    >
                                                        Submit Proof
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default Winnings;
