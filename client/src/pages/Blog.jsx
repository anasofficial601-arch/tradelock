import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Logo from '../components/Logo';
import { ArrowRight, Twitter } from 'lucide-react';

const Blog = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const res = await api.get('/blog');
                setBlogs(res.data);
            } catch (error) {
                console.error('Error fetching blogs:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchBlogs();
        
        document.title = 'Blog | Tradelock OS';
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) {
            metaDesc.setAttribute('content', 'Read the latest articles on trading psychology, tutorials, and updates from Tradelock OS.');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'description';
            meta.content = 'Read the latest articles on trading psychology, tutorials, and updates from Tradelock OS.';
            document.head.appendChild(meta);
        }
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-emerald-500/30 flex flex-col">
            {/* Navbar */}
            <nav className="border-b border-white/5 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        <Link to="/" className="flex items-center space-x-2 group">
                            <Logo size="md" />
                        </Link>
                        <div className="hidden md:flex items-center space-x-8">
                            <Link to="/#features" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Features</Link>
                            <Link to="/#pricing" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Pricing</Link>
                            <Link to="/blog" className="text-white font-medium text-sm border-b-2 border-emerald-500">Blog</Link>
                            <Link to="/login" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">Login</Link>
                            <Link to="/signup" className="px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-sm hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)] transition-all">Get Started</Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
                <div className="mb-12 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
                        The Tradelock Journal
                    </h1>
                    <p className="text-slate-400 max-w-2xl mx-auto text-lg">
                        Insights on trading psychology, discipline, and building a profitable system.
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {blogs.length === 0 && (
                            <div className="col-span-full text-center text-slate-500 py-10">No articles found.</div>
                        )}
                        {blogs.map((blog) => {
                            console.log('Post Data:', blog);
                            return (
                            <Link to={`/blog/${blog.slug}`} key={blog._id} className="group flex flex-col p-5 rounded-2xl border border-white/5 bg-gradient-to-br from-slate-900 to-slate-900/50 hover:border-emerald-500/30 hover:shadow-[0_0_30px_-10px_rgba(16,185,129,0.2)] transition-all duration-300">
                                {blog.coverImage && (
                                    <img 
                                        src={blog.coverImage} 
                                        alt={blog.title} 
                                        className="w-full h-[200px] object-cover rounded-xl mb-5 shadow-lg border border-white/5 group-hover:scale-[1.02] transition-transform duration-500"
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                    />
                                )}
                                {!blog.coverImage && (
                                     <div className="aspect-video w-full rounded-xl mb-5 bg-slate-800/50 border border-white/5 flex items-center justify-center">
                                         <Logo size="md" />
                                     </div>
                                )}
                                <div className="flex items-center space-x-2 mb-3">
                                    {blog.category && <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold">{blog.category}</span>}
                                    <span className="text-slate-500 text-xs">{new Date(blog.createdAt).toLocaleDateString()}</span>
                                </div>
                                <h2 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">{blog.title}</h2>
                                <p className="text-slate-400 text-sm mb-4 flex-grow line-clamp-3">{blog.excerpt}</p>
                                <div className="flex items-center text-emerald-500 font-medium text-sm mt-auto">
                                    Read Article <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </Link>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="py-12 bg-slate-950 border-t border-white/5 text-slate-500 text-sm mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center w-full">
                    <div className="mb-4 md:mb-0">
                        <p>&copy; 2026 Tradelock OS. All rights reserved.</p>
                    </div>
                    <div className="flex space-x-6">
                        <Link to="/blog" className="hover:text-white transition-colors">Blog</Link>
                        <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                        <a href="#" className="hover:text-white transition-colors flex items-center">
                            <Twitter className="w-4 h-4 mr-1" /> Twitter
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Blog;
