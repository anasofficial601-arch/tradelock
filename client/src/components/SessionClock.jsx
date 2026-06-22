import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const SessionClock = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Market Hours: 09:15 to 15:30
    const isMarketOpen = () => {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const totalMinutes = hours * 60 + minutes;

        const startMinutes = 9 * 60 + 15; // 09:15
        const endMinutes = 15 * 60 + 30;  // 15:30

        // Also check for weekends (0 = Sun, 6 = Sat)
        const day = now.getDay();
        if (day === 0 || day === 6) return false;

        return totalMinutes >= startMinutes && totalMinutes < endMinutes;
    };

    const isOpen = isMarketOpen();

    return (
        <div className="w-full h-full bg-gray-900 border border-gray-800 rounded-xl p-6 flex flex-col justify-between relative overflow-hidden group">
            {/* Background Glow */}
            <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full blur-3xl opacity-20 ${isOpen ? 'bg-emerald-500' : 'bg-gray-500'}`}></div>

            <div className="flex justify-between items-start z-10">
                <div className="flex items-center gap-2 text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-mono uppercase tracking-wider">Session Clock</span>
                </div>

                {/* Status Indicator */}
                <div className={`flex items-center gap-2 px-2 py-1 rounded text-[10px] font-bold border ${isOpen
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-900'
                        : 'bg-gray-800 text-gray-400 border-gray-700'
                    }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-gray-400'}`}></div>
                    {isOpen ? 'MARKET OPEN' : 'MARKET CLOSED'}
                </div>
            </div>

            <div className="text-center z-10 my-auto">
                <div className="text-4xl md:text-5xl font-mono font-bold text-white tracking-widest tabular-nums">
                    {time.toLocaleTimeString([], { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' }).toUpperCase()}
                </div>
                <div className="text-xs text-gray-500 font-mono mt-2 uppercase tracking-[0.2em]">
                    Local Time
                </div>
            </div>

            {/* Progress Bar (Percentage of Day) optional flair */}
            <div className="w-full h-1 bg-gray-800 rounded-full mt-4 overflow-hidden">
                {/* Just a visual line for now, or could measure market session progress */}
                <div className={`h-full opacity-30 ${isOpen ? 'bg-emerald-500' : 'bg-gray-600'}`} style={{ width: '100%' }}></div>
            </div>
        </div>
    );
};

export default SessionClock;
