import { useState, useEffect } from 'react';
import api from '../api/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const Charities = () => {
    const [charities, setCharities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredCharities = charities.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const fetchCharities = async () => {
        try {
            const res = await api.get('/charities');
            setCharities(res.data);
        } catch (error) {
            toast.error('Failed to load charities');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCharities();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Our Charity Partners</h1>
                    <p className="text-slate-400">Supporting a wide range of global causes through our draw pool.</p>
                </div>
                <div className="relative w-full md:w-64">
                    <input 
                        type="text" 
                        placeholder="Search charities..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-primary transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <span className="absolute right-3 top-2.5 text-slate-500 text-sm">🔍</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCharities.length === 0 ? (
                    <p className="text-slate-500 text-center py-12 col-span-full">No charities found matching your search.</p>
                ) : (
                    filteredCharities.map((charity, idx) => (
                        <motion.div 
                            key={charity.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-surface p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col"
                        >
                            <div className="bg-primary/20 text-primary w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-xl font-bold">
                                {charity.name.charAt(0)}
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2">{charity.name}</h2>
                            <p className="text-slate-400 text-sm flex-grow">{charity.description}</p>
                            <div className="mt-6 pt-4 border-t border-slate-800">
                                <span className="bg-slate-900 text-slate-400 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                                    Active Partner
                                </span>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Charities;
