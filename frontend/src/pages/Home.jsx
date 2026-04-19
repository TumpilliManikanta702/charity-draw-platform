import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Home = () => {
    return (
        <div className="flex flex-col items-center">
            {/* Hero Section */}
            <section className="py-20 px-4 text-center max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight">
                        Compete, Win, and <br/>
                        <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Support Global Causes</span>
                    </h1>
                    <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
                        The modern platform for competitive golf scoring. Join monthly draws, win prizes, and contribute to charities worldwide.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/signup" className="bg-primary hover:bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-primary/20">
                            Get Started Now
                        </Link>
                        <Link to="/charities" className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all border border-slate-700">
                            Explore Charities
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Features Section */}
            <section className="py-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto px-4 w-full">
                <div className="bg-surface p-8 rounded-3xl border border-slate-700/50">
                    <div className="bg-primary/20 text-primary w-12 h-12 rounded-xl flex items-center justify-center mb-6 text-xl">
                        🎯
                    </div>
                    <h3 className="text-xl font-bold text-white mb-4">Precision Scoring</h3>
                    <p className="text-slate-400">Add and track your latest 5 golf scores with our streamlined dashboard interface.</p>
                </div>
                <div className="bg-surface p-8 rounded-3xl border border-slate-700/50">
                    <div className="bg-secondary/20 text-secondary w-12 h-12 rounded-xl flex items-center justify-center mb-6 text-xl">
                        🎰
                    </div>
                    <h3 className="text-xl font-bold text-white mb-4">Monthly Draws</h3>
                    <p className="text-slate-400">Participate in transparent monthly draws with prize pools distributed across multiple match tiers.</p>
                </div>
                <div className="bg-surface p-8 rounded-3xl border border-slate-700/50">
                    <div className="bg-accent/20 text-accent w-12 h-12 rounded-xl flex items-center justify-center mb-6 text-xl">
                        🤝
                    </div>
                    <h3 className="text-xl font-bold text-white mb-4">Charity Impact</h3>
                    <p className="text-slate-400">Every win supports a cause. Automatically contribute a percentage of your winnings to your chosen charity.</p>
                </div>
            </section>

            {/* Featured Charity Spotlight */}
            <section className="py-20 w-full bg-slate-900/50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex flex-col md:flex-row items-center gap-12">
                        <motion.div 
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="flex-1"
                        >
                            <span className="text-primary font-bold text-sm uppercase tracking-widest mb-4 block">Charity Spotlight</span>
                            <h2 className="text-4xl font-bold text-white mb-6">EduCare Foundation</h2>
                            <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                                Our featured partner this month, EduCare Foundation, is dedicated to breaking the cycle of poverty by providing quality education to underprivileged children across Southeast Asia. 
                                <br/><br/>
                                By joining HopeDraw, you're directly funding classrooms, teacher training, and essential learning materials for those who need it most.
                            </p>
                            <Link to="/signup" className="text-white font-bold flex items-center gap-2 group">
                                Support this cause <span className="group-hover:translate-x-1 transition-transform">→</span>
                            </Link>
                        </motion.div>
                        <motion.div 
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="flex-1"
                        >
                            <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl shadow-primary/10 border border-slate-700/50">
                                <img 
                                    src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800" 
                                    alt="Children learning" 
                                    className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                                <div className="absolute bottom-6 left-6">
                                    <p className="text-white font-bold text-xl">Changing lives through learning</p>
                                    <p className="text-slate-400 text-sm">EduCare Foundation x HopeDraw</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-32 px-4 text-center">
                <h2 className="text-4xl font-bold text-white mb-8">Ready to make an impact?</h2>
                <Link to="/signup" className="bg-primary hover:bg-blue-600 text-white px-10 py-5 rounded-2xl font-bold text-xl transition-all shadow-xl shadow-primary/30 inline-block">
                    Join the Movement
                </Link>
            </section>
        </div>
    );
};

export default Home;
