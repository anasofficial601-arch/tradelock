import { useState } from 'react';
import { LayoutDashboard, BookOpen, BarChart2, Settings, LogOut, NotebookPen, Calendar, Rocket, MessageSquare, Crown } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import WaitlistModal from './WaitlistModal';
import FeedbackModal from './FeedbackModal';
import Logo from './Logo';

const Sidebar = ({ onLogout, user }) => {
    const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

    // Beta Founder Logic (Signup before Feb 28, 2026)
    const isBetaFounder = user?.createdAt && new Date(user.createdAt) < new Date('2026-02-28');

    return (
        <div className="fixed bottom-0 left-0 w-full h-16 flex-row lg:top-0 lg:left-0 lg:w-20 lg:h-screen lg:flex-col bg-neutral-950 border-t lg:border-r border-neutral-800 flex items-center justify-between lg:justify-start lg:py-6 z-50 px-4 lg:px-0">
            {/* Logo / Brand Icon Placeholder */}
            {/* Logo / Brand Icon Placeholder */}
            <div className="hidden lg:block mb-8 p-1.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10 shadow-[0_0_20px_-5px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_-5px_rgba(16,185,129,0.4)] transition-all duration-300">
                <Logo size="sm" showText={false} />
            </div>

            {/* Navigation Items */}
            <div className="flex-1 flex flex-row lg:flex-col gap-2 sm:gap-6 w-full items-center justify-between lg:justify-start overflow-x-auto no-scrollbar">
                <NavItem icon={LayoutDashboard} to="/dashboard" title="Dashboard" id="tour-nav-dashboard" />
                <NavItem icon={Calendar} to="/calendar" title="Calendar" id="tour-nav-calendar" />
                <NavItem icon={NotebookPen} to="/notebook" title="Notebook" id="tour-nav-notebook" />
                <NavItem icon={BookOpen} to="/journal" title="Trade Journal" id="tour-nav-journal" />
                <NavItem icon={BarChart2} to="/analytics" title="Analytics" id="tour-nav-analytics" />
                <NavItem icon={Settings} to="/settings" title="Settings" id="tour-nav-settings" />
            </div>

            {/* UPGRADE BUTTON */}
            {!isBetaFounder && (
                <div className="hidden lg:block mb-6">
                    <button
                        onClick={() => setIsWaitlistOpen(true)}
                        className="p-3 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-emerald-400 hover:text-white hover:from-emerald-500 hover:to-cyan-500 rounded-xl transition-all shadow-[0_0_15px_-5px_rgba(16,185,129,0.3)] group"
                        title="Upgrade to Pro"
                    >
                        <Rocket className="w-6 h-6 group-hover:animate-pulse" />
                    </button>
                </div>
            )}

            {/* Bottom Actions */}
            <div className="hidden lg:flex mt-auto pb-4 flex-col gap-4 items-center">
                {/* User Profile Avatar */}
                <div className="relative group flex items-center justify-center cursor-default">
                    <div className={`w-10 h-10 rounded-full bg-neutral-900 border-2 flex items-center justify-center text-sm font-bold text-neutral-400 transition-all duration-300 ${isBetaFounder ? 'border-amber-400/80 shadow-[0_0_15px_-3px_rgba(251,191,36,0.3)] text-amber-100' : 'border-neutral-700 hover:border-neutral-500'}`}>
                        {user?.name ? user.name.slice(0, 2).toUpperCase() : 'U'}
                    </div>

                    {/* Tooltip / Popover */}
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-sm z-50 w-52 hidden group-hover:block transition-all shadow-2xl skew-x-1 origin-left">
                        <div className="font-bold text-white text-base">{user?.name || 'Trader'}</div>
                        <div className="text-xs text-neutral-500 font-mono mt-0.5 mb-2">{user?.email || ''}</div>

                        {isBetaFounder ? (
                            <div className="flex items-center gap-2 p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
                                <Crown className="w-4 h-4 fill-amber-400/20" />
                                <span className="text-xs uppercase tracking-wider font-bold">Beta Founder</span>
                            </div>
                        ) : (
                            <div className="text-xs text-neutral-600">Member since {new Date(user?.createdAt || Date.now()).getFullYear()}</div>
                        )}
                    </div>
                </div>

                <div className="w-8 h-[1px] bg-neutral-800/50"></div>

                <button
                    onClick={() => setIsFeedbackOpen(true)}
                    className="p-3 text-neutral-500 hover:text-emerald-400 hover:bg-neutral-900 rounded-xl transition-all"
                    title="Feedback"
                    id="tour-nav-feedback"
                >
                    <MessageSquare className="w-6 h-6" />
                </button>

                <button
                    onClick={onLogout}
                    className="p-3 text-neutral-500 hover:text-red-500 hover:bg-neutral-900 rounded-xl transition-all"
                    title="Logout"
                >
                    <LogOut className="w-6 h-6" />
                </button>
            </div>

            <WaitlistModal isOpen={isWaitlistOpen} onClose={() => setIsWaitlistOpen(false)} />
            <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} user={user} />
        </div>
    );
};

const NavItem = ({ icon: Icon, to, title, id }) => (
    <NavLink
        to={to}
        title={title}
        id={id}
        className={({ isActive }) => `p-2 sm:p-3 rounded-xl transition-all relative group shrink-0 ${isActive
            ? 'text-emerald-400 bg-emerald-400/10 lg:border-r-2 border-emerald-400'
            : 'text-neutral-500 hover:text-neutral-300'
            }`}
    >
        <Icon className="w-6 h-6" />
    </NavLink>
);

export default Sidebar;
