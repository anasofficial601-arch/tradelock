import React from 'react';
import { Link } from 'react-router-dom';
import { X, TrendingUp, TrendingDown, Minus, NotebookPen } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

const DayDetailsModal = ({ isOpen, onClose, date, trades, journalEntry, currency = 'USD' }) => {
    if (!isOpen) return null;

    const totalPnl = trades.reduce((acc, t) => acc + (t.netPnl || 0), 0);
    const winRate = trades.length > 0
        ? Math.round((trades.filter(t => (t.netPnl || 0) > 0).length / trades.length) * 100)
        : 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md">
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-[95%] sm:w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-neutral-800 bg-neutral-900/50">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-3">
                            <span className="font-mono text-emerald-400">{date}</span>
                            <span className="text-neutral-600 text-sm font-normal">Daily Overview</span>
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-neutral-800 rounded-full transition-colors text-neutral-500 hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Summary Stats */}
                <div className="flex flex-col sm:grid sm:grid-cols-3 gap-3 p-4 sm:p-6 bg-neutral-900/30 border-b border-neutral-800">
                    <div className="p-3 sm:p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex sm:flex-col items-center sm:items-start justify-between sm:justify-start">
                        <div className="text-neutral-500 text-[10px] sm:text-xs uppercase tracking-wider mb-0 sm:mb-1">Net P&L</div>
                        <div className={`text-xl sm:text-2xl font-bold font-mono ${totalPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {totalPnl > 0 ? '+' : ''}{formatCurrency(totalPnl, currency)}
                        </div>
                    </div>
                    <div className="p-3 sm:p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex sm:flex-col items-center sm:items-start justify-between sm:justify-start">
                        <div className="text-neutral-500 text-[10px] sm:text-xs uppercase tracking-wider mb-0 sm:mb-1">Trades</div>
                        <div className="text-xl sm:text-2xl font-bold text-white">{trades.length}</div>
                    </div>
                    <div className="p-3 sm:p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex sm:flex-col items-center sm:items-start justify-between sm:justify-start">
                        <div className="text-neutral-500 text-[10px] sm:text-xs uppercase tracking-wider mb-0 sm:mb-1">Win Rate</div>
                        <div className="text-xl sm:text-2xl font-bold text-indigo-400">{winRate}%</div>
                    </div>
                </div>

                {/* Notebook Button Moved to Body for spacing */}
                <div className="p-4 sm:p-6 border-b border-neutral-800">
                    <Link
                        to={`/notebook?date=${date}`}
                        className="flex items-center justify-center gap-2 w-full p-3 sm:p-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all font-bold border border-neutral-700 text-sm"
                    >
                        <NotebookPen size={16} />
                        Read Daily Note
                    </Link>
                </div>

                {/* Journal Section - Inline Display */}
                {(journalEntry?.morningPlan || journalEntry?.eveningReview) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 border-b border-neutral-800 bg-neutral-900/20">
                        {journalEntry.morningPlan && (
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                    Morning Plan
                                </label>
                                <div
                                    className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl text-sm text-neutral-300 font-mono max-h-40 overflow-y-auto prose prose-invert prose-sm max-w-none"
                                    dangerouslySetInnerHTML={{ __html: journalEntry.morningPlan }}
                                />
                            </div>
                        )}
                        {journalEntry.eveningReview && (
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-purple-400 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                                    Evening Review
                                </label>
                                <div
                                    className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl text-sm text-neutral-300 font-mono max-h-40 overflow-y-auto prose prose-invert prose-sm max-w-none"
                                    dangerouslySetInnerHTML={{ __html: journalEntry.eveningReview }}
                                />
                            </div>
                        )}
                    </div>
                )}

                {/* Trades List - Compact Table */}
                <div className="flex-1 overflow-y-auto p-0">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-neutral-900/50 text-neutral-500 text-[10px] sm:text-xs uppercase tracking-wider sticky top-0 backdrop-blur-sm z-10">
                            <tr>
                                <th className="p-3 sm:p-4 font-medium hidden sm:table-cell">Time</th>
                                <th className="p-3 sm:p-4 font-medium">Symbol</th>
                                <th className="p-3 sm:p-4 font-medium hidden sm:table-cell">Side</th>
                                <th className="p-3 sm:p-4 font-medium hidden sm:table-cell">Strategy</th>
                                <th className="p-3 sm:p-4 font-medium text-right">Net P&L</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-800">
                            {trades.map((trade, index) => (
                                <tr key={index} className="hover:bg-neutral-800/30 transition-colors group">
                                    <td className="p-3 sm:p-4 text-xs sm:text-sm font-mono text-neutral-500 hidden sm:table-cell">
                                        {trade.time || new Date(trade.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </td>
                                    <td className="p-3 sm:p-4 font-bold text-white text-sm sm:text-base">{trade.symbol}</td>
                                    <td className="p-3 sm:p-4 hidden sm:table-cell">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${trade.type === 'LONG' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                                            }`}>
                                            {trade.type}
                                        </span>
                                    </td>
                                    <td className="p-3 sm:p-4 text-xs sm:text-sm text-neutral-400 hidden sm:table-cell">{trade.strategy || '-'}</td>
                                    <td className={`p-3 sm:p-4 text-right font-mono font-bold text-xs sm:text-sm ${trade.netPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {trade.netPnl > 0 ? '+' : ''}{formatCurrency(trade.netPnl || 0, currency)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {trades.length === 0 && (
                        <div className="text-center py-12 text-neutral-500">
                            No trades recorded for this day.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DayDetailsModal;
