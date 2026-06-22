import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { Helmet } from 'react-helmet-async';
import Logo from '../components/Logo';
import { ArrowLeft, Twitter } from 'lucide-react';

const BlogPost = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlog = async () => {
            try {
                const res = await api.get(`/blog/${slug}`);
                setBlog(res.data);
            } catch (error) {
                console.error('Error fetching blog post:', error);
                navigate('/blog'); // Redirect on error
            } finally {
                setLoading(false);
            }
        };
        fetchBlog();
    }, [slug, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    if (!blog) return null;

    console.log('Post Data:', blog);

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
            <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <Helmet>
                    <title>{blog.title} | Tradelock OS</title>
                    <meta name="description" content={blog.excerpt || ''} />
                    <link rel="canonical" href={`https://tradelockos.com/blog/${blog.slug}`} />
                    <meta property="og:title" content={`${blog.title} | Tradelock OS`} />
                    <meta property="og:description" content={blog.excerpt || ''} />
                </Helmet>
                <Link to="/blog" className="inline-flex items-center text-slate-400 hover:text-emerald-400 transition-colors mb-8 text-sm font-medium">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog
                </Link>

                <article>
                    <header className="mb-10 text-center md:text-left">
                        {blog.coverImage && (
                            <img 
                                src={blog.coverImage} 
                                alt={blog.title} 
                                className="w-full h-[300px] md:h-[450px] object-cover rounded-2xl mb-8 shadow-2xl border border-white/10"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        )}
                        <div className="flex items-center justify-center md:justify-start space-x-3 mb-6">
                            {blog.category && <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold">{blog.category}</span>}
                            <span className="text-slate-500 text-sm">{new Date(blog.createdAt).toLocaleDateString()}</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-white leading-tight">
                            {blog.title}
                        </h1>
                        {blog.excerpt && (
                            <p className="text-xl text-slate-400 leading-relaxed border-l-4 border-emerald-500 pl-4 italic mb-8">
                                {blog.excerpt}
                            </p>
                        )}
                    </header>

                    <div 
                        className="prose prose-invert prose-emerald max-w-none prose-lg
                                   prose-headings:font-bold prose-headings:text-white
                                   prose-a:text-emerald-400 hover:prose-a:text-emerald-300
                                   prose-p:text-slate-300 prose-p:leading-relaxed
                                   prose-li:text-slate-300
                                   prose-strong:text-white prose-strong:font-semibold
                                   prose-blockquote:border-emerald-500 prose-blockquote:bg-slate-900/50 prose-blockquote:px-6 prose-blockquote:py-2 prose-blockquote:rounded-r-lg prose-blockquote:not-italic
                                   prose-img:rounded-xl prose-img:shadow-xl"
                        dangerouslySetInnerHTML={{ __html: blog.content }}
                    />
                </article>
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

export default BlogPost;
