import { useState, useEffect } from 'react';
import {
    format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
    eachDayOfInterval, addMonths, subMonths, isSameMonth, isSameDay, parseISO
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import DayDetailsModal from '../components/DayDetailsModal';
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import api from '../api';
import { formatCurrency } from '../utils/formatCurrency';

const Calendar = ({ user }) => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [trades, setTrades] = useState([]);
    const [journalEntries, setJournalEntries] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedDate, setSelectedDate] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [tradesRes, journalRes] = await Promise.all([
                api.get('/trades'),
                api.get('/journal')
            ]);
            setTrades(tradesRes.data);
            setJournalEntries(journalRes.data);
        } catch (err) {
            console.error("Failed to fetch data", err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const onDateClick = (day) => {
        const dayTrades = getTradesForDay(day);
        if (dayTrades.length > 0) {
            setSelectedDate(format(day, 'yyyy-MM-dd'));
            setModalOpen(true);
        }
    };

    const getTradesForDay = (day) => {
        return trades.filter(trade => {
            // Robust Date Matching (Timezone Agnostic)
            // We compare strict 'YYYY-MM-DD' strings from the source data 
            // against the calendar day string.

            if (!trade.date && !trade.createdAt) return false;

            const dayString = format(day, 'yyyy-MM-dd');
            let tradeDateString = '';

            if (trade.date) {
                // If it's already a string (ISO), slice it to get YYYY-MM-DD
                // This assumes the backend stores it as '2023-10-27T00:00:00.000Z' 
                // and we want that EXACT date, ignoring browser timezone.
                if (typeof trade.date === 'string') {
                    tradeDateString = trade.date.split('T')[0];
                } else {
                    // Fallback if it's somehow a Date object
                    tradeDateString = format(new Date(trade.date), 'yyyy-MM-dd');
                }
            } else if (trade.createdAt) {
                tradeDateString = new Date(trade.createdAt).toISOString().split('T')[0];
            }

            return tradeDateString === dayString;
        });
    };

    const getJournalForDay = (day) => {
        // Find entry where date string matches YYYY-MM-DD of the calendar day
        const dayStr = format(day, 'yyyy-MM-dd');
        return journalEntries.find(e => e.date === dayStr);
    };

    const getDailyPnl = (day) => {
        const dayTrades = getTradesForDay(day);
        return dayTrades.reduce((acc, t) => acc + (t.netPnl || 0), 0);
    };

    const getMonthlyStats = () => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);
        const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

        let totalPnl = 0;
        let greenDays = 0;
        let redDays = 0;

        daysInMonth.forEach(day => {
            const dailyPnl = getDailyPnl(day);
            if (dailyPnl !== 0) {
                totalPnl += dailyPnl;
                if (dailyPnl > 0) greenDays++;
                if (dailyPnl < 0) redDays++;
            }
        });

        const totalTradingDays = greenDays + redDays;
        const winRate = totalTradingDays > 0 ? Math.round((greenDays / totalTradingDays) * 100) : 0;

        return { totalPnl, winRate, greenDays, redDays };
    };

    const renderHeader = () => {
        const stats = getMonthlyStats();

        return (
            <div className="flex flex-col gap-6 mb-8 px-4">
                {/* Navigation Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-500/10 rounded-xl">
                            <CalendarIcon className="w-6 h-6 text-emerald-500" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-wide">
                                {format(currentMonth, 'MMMM yyyy')}
                            </h1>
                            <p className="text-neutral-500 text-sm">Performance Overview</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 bg-neutral-900/50 p-1 rounded-lg border border-neutral-800">
                        <button onClick={prevMonth} className="p-2 hover:bg-neutral-800 rounded-md text-neutral-400 hover:text-white transition-colors">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={nextMonth} className="p-2 hover:bg-neutral-800 rounded-md text-neutral-400 hover:text-white transition-colors">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Monthly Stats Row */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-neutral-900/50 border border-neutral-800 rounded-xl flex items-center justify-between">
                        <div>
                            <div className="text-neutral-500 text-xs uppercase tracking-wider mb-1">Total P&L</div>
                            <div className={`text-2xl font-bold font-mono ${stats.totalPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {stats.totalPnl >= 0 ? '+' : ''}{formatCurrency(stats.totalPnl, user?.currency || 'USD')}
                            </div>
                        </div>
                    </div>
                    <div className="p-4 bg-neutral-900/50 border border-neutral-800 rounded-xl flex items-center justify-between">
                        <div>
                            <div className="text-neutral-500 text-xs uppercase tracking-wider mb-1">Win Rate</div>
                            <div className="text-2xl font-bold text-white">
                                {stats.winRate}% <span className="text-sm text-neutral-500 font-normal">of Days Green</span>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 bg-neutral-900/50 border border-neutral-800 rounded-xl flex items-center justify-between">
                        <div>
                            <div className="text-neutral-500 text-xs uppercase tracking-wider mb-1">Green vs Red</div>
                            <div className="text-2xl font-bold text-white flex gap-2">
                                <span className="text-emerald-400">{stats.greenDays} Green</span>
                                <span className="text-neutral-600">/</span>
                                <span className="text-red-400">{stats.redDays} Red</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderDays = () => {
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        return (
            <div className="grid grid-cols-7 mb-4 px-4 text-center">
                {days.map(day => (
                    <div key={day} className="text-sm font-bold text-neutral-500 uppercase tracking-wider py-2">
                        {day}
                    </div>
                ))}
            </div>
        );
    };

    const renderCells = () => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const rows = [];
        let days = [];
        let day = startDate;
        let formattedDate = "";

        while (day <= endDate) {
            for (let i = 0; i < 7; i++) {
                formattedDate = format(day, 'd');
                const cloneDay = day;
                const isCurrentMonth = isSameMonth(day, monthStart);
                const dailyPnl = getDailyPnl(cloneDay);
                const dayTrades = getTradesForDay(cloneDay);
                const hasTrades = dayTrades.length > 0;

                // Determine Cell Styling
                let bgClass = "bg-neutral-950 text-neutral-500"; // Default / Empty
                let borderClass = "border-neutral-800/50";

                if (hasTrades) {
                    if (dailyPnl > 0) {
                        bgClass = "bg-emerald-500/10 text-emerald-400";
                        borderClass = "border-emerald-500/30";
                    } else if (dailyPnl < 0) {
                        bgClass = "bg-red-500/10 text-red-400";
                        borderClass = "border-red-500/30";
                    } else {
                        bgClass = "bg-neutral-800 text-neutral-300";
                        borderClass = "border-neutral-700";
                    }
                }

                if (!isCurrentMonth) {
                    bgClass = "bg-black/40 text-neutral-800";
                }

                days.push(
                    <div
                        key={day}
                        className={`
                            relative h-32 flex flex-col justify-between p-3 transition-all border
                            ${bgClass} ${borderClass}
                            ${hasTrades ? "hover:scale-[1.02] cursor-pointer shadow-lg z-10" : ""}
                        `}
                        onClick={() => onDateClick(cloneDay)}
                    >
                        {/* Top Left: Date */}
                        <span className={`text-sm font-bold ${!isCurrentMonth ? "text-neutral-800" : "opacity-50"}`}>
                            {formattedDate}
                        </span>

                        {hasTrades && (
                            <>
                                {/* Center: P&L */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <span className={`text-lg font-black font-mono tracking-tight ${dailyPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {dailyPnl > 0 ? '+' : ''}{formatCurrency(dailyPnl, user?.currency || 'USD')}
                                    </span>
                                </div>

                                {/* Bottom Right: Trade Count */}
                                <div className="self-end">
                                    <span className="text-xs font-bold text-neutral-400 bg-black/40 px-2 py-1 rounded-md border border-white/5">
                                        {dayTrades.length}x
                                    </span>
                                </div>
                            </>
                        )}
                    </div>
                );
                day = new Date(day.getTime() + 86400000); // Add 1 day safely
            }
            rows.push(
                <div className="grid grid-cols-7 gap-1 px-4 mb-1" key={day}>
                    {days}
                </div>
            );
            days = [];
        }
        return <div className="flex-1 overflow-y-auto pb-8">{rows}</div>;
    };

    return (
        <div className="flex h-screen bg-black text-white font-sans selection:bg-emerald-500/30">
            <Sidebar onLogout={handleLogout} />

            <main className="flex-1 flex flex-col h-full overflow-hidden pt-8 ml-20">
                {renderHeader()}
                {renderDays()}
                {renderCells()}
            </main>

            <DayDetailsModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                date={selectedDate}
                trades={selectedDate ? getTradesForDay(parseISO(selectedDate)) : []}
                journalEntry={selectedDate ? getJournalForDay(parseISO(selectedDate)) : null}
                currency={user?.currency || 'USD'}
            />
        </div>
    );
};

export default Calendar;
