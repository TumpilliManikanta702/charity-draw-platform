import { useState, useEffect } from 'react';
import api from '../api/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const Draws = () => {
    const [draws, setDraws] = useState([]);
    const [loading, setLoading] = useState(true);
    const [playing, setPlaying] = useState(false);

    const fetchDraws = async () => {
        try {
            const res = await api.get('/draws');
            setDraws(res.data);
        } catch (error) {
            toast.error('Failed to fetch draw results');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDraws();
    }, []);

    const handlePlayDraw = async () => {
        setPlaying(true);
        try {
            const res = await api.post('/draw/play');
            if (res.data.alreadyPlayed) {
                toast.info(`You've already played this draw! Result: Matched ${res.data.matchCount} numbers.`);
            } else if (res.data.won) {
                toast.success(`🎉 You won $${res.data.amount.toFixed(2)}!`);
            } else {
                toast.info(`Better luck next time! You matched ${res.data.matchCount} numbers.`);
            }
            fetchDraws();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to play draw');
        } finally {
            setPlaying(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Monthly Draw</h1>
                    <p className="text-slate-400">Participate and win based on your recent scores.</p>
                </div>
                <button 
                    onClick={handlePlayDraw}
                    disabled={playing}
                    className="bg-accent hover:bg-purple-600 disabled:bg-slate-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-accent/20 flex items-center gap-2"
                >
                    {playing ? (
                        <>
                            <div className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full"></div>
                            Processing...
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                            </svg>
                            Play Monthly Draw
                        </>
                    )}
                </button>
            </div>

            {loading ? (
                <div className="animate-pulse space-y-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-800 rounded-xl"></div>)}
                </div>
            ) : draws.length === 0 ? (
                <div className="text-center py-20 bg-surface rounded-2xl border border-slate-700/50">
                    <h3 className="text-xl text-slate-300 font-medium">No draws have been processed yet</h3>
                    <p className="text-slate-500 mt-2">Check back later once the admin runs the draw.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {draws.map((draw, idx) => (
                        <motion.div 
                            key={draw.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-surface border border-slate-700 rounded-2xl overflow-hidden shadow-lg p-6 relative group hover:border-slate-600 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-white">Draw #{draw.id}</h3>
                                    <p className="text-sm text-slate-400">{new Date(draw.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric'})}</p>
                                </div>
                            </div>
                            
                            <div className="bg-slate-900 rounded-xl p-4 mb-4">
                                <p className="text-xs text-slate-500 text-center mb-3 uppercase tracking-widest font-semibold">Winning Numbers</p>
                                <div className="flex justify-center gap-3">
                                    {draw.numbers.map((num, nIdx) => (
                                        <div key={nIdx} className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold shadow-inner">
                                            {num}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Draws;
