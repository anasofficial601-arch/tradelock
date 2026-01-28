import { useState } from 'react';
import { LayoutDashboard, BookOpen, BarChart2, Settings, LogOut, NotebookPen, Calendar, Rocket } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import WaitlistModal from './WaitlistModal';

const Sidebar = ({ onLogout }) => {
    const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);

    return (
        <div className="fixed top-0 left-0 w-20 bg-neutral-950 border-r border-neutral-800 flex flex-col items-center py-6 h-screen z-50">
            {/* Logo / Brand Icon Placeholder */}
            <div className="mb-8 p-2 bg-emerald-500/10 rounded-lg">
                <div className="w-6 h-6 bg-emerald-500 rounded-sm"></div>
            </div>

            {/* Navigation Items */}
            <div className="flex-1 flex flex-col gap-6 w-full items-center">
                <NavItem icon={LayoutDashboard} to="/dashboard" title="Dashboard" id="tour-nav-dashboard" />
                <NavItem icon={Calendar} to="/calendar" title="Calendar" id="tour-nav-calendar" />
                <NavItem icon={NotebookPen} to="/notebook" title="Notebook" id="tour-nav-notebook" />
                <NavItem icon={BookOpen} to="/journal" title="Trade Journal" id="tour-nav-journal" />
                <NavItem icon={BarChart2} to="/analytics" title="Analytics" id="tour-nav-analytics" />
                <NavItem icon={Settings} to="/settings" title="Settings" id="tour-nav-settings" />
            </div>

            {/* UPGRADE BUTTON */}
            <div className="mb-6">
                <button
                    onClick={() => setIsWaitlistOpen(true)}
                    className="p-3 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-emerald-400 hover:text-white hover:from-emerald-500 hover:to-cyan-500 rounded-xl transition-all shadow-[0_0_15px_-5px_rgba(16,185,129,0.3)] group"
                    title="Upgrade to Pro"
                >
                    <Rocket className="w-6 h-6 group-hover:animate-pulse" />
                </button>
            </div>

            {/* Bottom Actions */}
            <div className="mt-auto pb-4">
                <button
                    onClick={onLogout}
                    className="p-3 text-neutral-500 hover:text-red-500 hover:bg-neutral-900 rounded-xl transition-all"
                    title="Logout"
                >
                    <LogOut className="w-6 h-6" />
                </button>
            </div>

            <WaitlistModal isOpen={isWaitlistOpen} onClose={() => setIsWaitlistOpen(false)} />
        </div>
    );
};

const NavItem = ({ icon: Icon, to, title, id }) => (
    <NavLink
        to={to}
        title={title}
        id={id}
        className={({ isActive }) => `p-3 rounded-xl transition-all relative group ${isActive
            ? 'text-emerald-400 bg-emerald-400/10 border-r-2 border-emerald-400'
            : 'text-neutral-500 hover:text-neutral-300'
            }`}
    >
        <Icon className="w-6 h-6" />
    </NavLink>
);

export default Sidebar;
