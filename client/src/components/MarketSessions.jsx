import React, { useState, useEffect } from 'react';
import { Globe, Clock } from 'lucide-react';

const MARKETS = [
    {
        id: 'ny',
        name: 'New York',
        flag: '🇺🇸',
        openHour: 14,
        openMinute: 30,
        closeHour: 21,
        closeMinute: 0
    },
    {
        id: 'london',
        name: 'London',
        flag: '🇬🇧',
        openHour: 8,
        openMinute: 0,
        closeHour: 16,
        closeMinute: 30
    },
    {
        id: 'mumbai',
        name: 'Mumbai',
        flag: '🇮🇳',
        openHour: 3,
        openMinute: 45,
        closeHour: 10,
        closeMinute: 0
    }
];

const MarketSessions = () => {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(new Date());
        }, 1000 * 60); // Update every minute
        return () => clearInterval(timer);
    }, []);

    const getMarketStatus = (market) => {
        const utcHours = now.getUTCHours();
        const utcMinutes = now.getUTCMinutes();
        const currentTotalMinutes = utcHours * 60 + utcMinutes;

        const openTotalMinutes = market.openHour * 60 + market.openMinute;
        const closeTotalMinutes = market.closeHour * 60 + market.closeMinute;

        // Check for weekend (0=Sun, 6=Sat)
        const day = now.getUTCDay();
        if (day === 0 || day === 6) {
            return { isOpen: false, statusText: 'WEEKEND', nextOpenIn: null };
        }

        let isOpen = false;
        if (currentTotalMinutes >= openTotalMinutes && currentTotalMinutes < closeTotalMinutes) {
            isOpen = true;
        }

        if (isOpen) {
            return { isOpen: true, statusText: 'OPEN', nextOpenIn: null };
        } else {
            // Calculate time until open
            let minutesUntilOpen = openTotalMinutes - currentTotalMinutes;
            if (minutesUntilOpen < 0) {
                // Opens tomorrow
                minutesUntilOpen += 24 * 60;
            }

            const hours = Math.floor(minutesUntilOpen / 60);
            const mins = minutesUntilOpen % 60;

            return {
                isOpen: false,
                statusText: 'CLOSED',
                nextOpenIn: `Opens in ${hours}h ${mins}m`
            };
        }
    };

    return (
        <div className="min-h-[60px] flex items-center bg-gray-900 border-y sm:border border-gray-800 rounded-none sm:rounded-xl p-4 shadow-lg overflow-x-auto overflow-y-hidden hide-scrollbar w-full flex-col md:flex-row justify-between gap-4 md:gap-2">
            {/* Header */}
            <div className="flex items-center gap-2 text-gray-400 md:border-r border-gray-800 md:pr-4 md:mr-2">
                <Globe className="w-4 h-4" />
                <span className="text-xs font-mono uppercase tracking-wider whitespace-nowrap">Market Sessions (UTC)</span>
            </div>

            {/* List */}
            <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 md:gap-2">
                {MARKETS.map(market => {
                    const status = getMarketStatus(market);
                    return (
                        <div key={market.id} className="flex flex-1 items-center justify-between md:justify-center gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-lg">{market.flag}</span>
                                <span className="text-sm font-medium text-gray-300 font-sans whitespace-nowrap">{market.name}</span>
                            </div>

                            <div className="flex flex-col items-end md:items-start">
                                <div className={`flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded border ${status.isOpen
                                    ? 'bg-emerald-950/50 text-emerald-400 border-emerald-900/50'
                                    : 'bg-gray-800/50 text-gray-500 border-gray-700/50'
                                    }`}>
                                    <div className={`w-1.5 h-1.5 rounded-full ${status.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'}`}></div>
                                    {status.statusText}
                                </div>
                                {status.nextOpenIn && (
                                    <span className="text-[9px] text-gray-600 mt-0.5 font-mono whitespace-nowrap">
                                        {status.nextOpenIn}
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default MarketSessions;
