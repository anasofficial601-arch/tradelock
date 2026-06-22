import { useState, useEffect } from 'react';
import { Search, Download, Trash2, ArrowUpRight, ArrowDownRight, BookOpen, Upload, Skull, Eye, X } from 'lucide-react';
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import api from '../api';
import Sidebar from '../components/Sidebar';
import ImportModal from '../components/ImportModal';
import { formatCurrency } from '../utils/formatCurrency';

const Journal = ({ user, onUpdate }) => {
    const [trades, setTrades] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        if (user) {
            fetchTrades();
        }
    }, [user]);

    const fetchTrades = async () => {
        setLoading(true);
        try {
            const res = await api.get('/trades');
            setTrades(res.data);
        } catch (err) {
            console.error("Failed to fetch trades", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTrade = async (tradeId) => {
        if (!window.confirm('Are you sure you want to delete this trade?')) return;
        try {
            await api.delete(`/trades/${tradeId}`);
            setTrades(trades.filter(t => t._id !== tradeId));
        } catch (err) {
            console.error("Failed to delete trade", err);
        }
    };

    const handleExportCSV = () => {
        if (!trades || trades.length === 0) {
            alert("No trades to export.");
            return;
        }

        // 1. Define Headers
        const headers = ["Date", "Time", "Symbol", "Strategy", "Type", "Entry", "Exit", "Qty", "Net P&L", "Notes"];

        // 2. Map Data
        const rows = trades.map(trade => {
            const dateObj = new Date(trade.date);
            const dateStr = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD
            const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

            const fees = trade.fees || 0;
            const netPnl = trade.netPnl !== undefined ? trade.netPnl : (trade.pnl - fees);

            return [
                dateStr,
                timeStr,
                trade.symbol,
                trade.strategy || 'General',
                trade.type,
                trade.entry,
                trade.exit,
                trade.qty,
                netPnl.toFixed(2), // Clean number
                `"${(trade.notes || '').replace(/"/g, '""')}"` // Escape quotes in notes
            ];
        });

        // 3. Construct CSV String
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        // 4. Trigger Download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Tradelock_Trades_Export_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    // Filter Logic
    const filteredTrades = trades.filter(trade =>
        trade.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleAll = () => {
        if (selectedIds.length === filteredTrades.length && filteredTrades.length > 0) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredTrades.map(t => t._id));
        }
    };

    const toggleOne = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(i => i !== id));
        } else {
            setSelectedIds([...selectedIds, id]);
        }
    };

    const handleBulkDelete = async () => {
        if (!window.confirm(`Are you sure you want to permanently delete ${selectedIds.length} trades?`)) return;
        try {
            await api.delete('/trades/bulk', { data: { tradeIds: selectedIds } });
            setTrades(trades.filter(t => !selectedIds.includes(t._id)));
            setSelectedIds([]);
        } catch (err) {
            console.error("Failed to bulk delete trades", err);
        }
    };

    return (
        <div className="flex h-screen bg-black text-white overflow-hidden font-sans selection:bg-emerald-500/30">
            <Sidebar onLogout={handleLogout} user={user} />

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative ml-0 lg:ml-20 pb-20 lg:pb-0">

                {/* HEADER */}
                <div className="w-full py-4 px-4 sm:px-6 border-b border-gray-800 bg-gray-900/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
                            <BookOpen className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-lg sm:text-xl font-bold tracking-wide text-white">TRADE HISTORY</h1>
                            <p className="text-[10px] sm:text-xs text-gray-500 font-mono">ALL EXECUTIONS & LOGS</p>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                        {/* Search Bar */}
                        <div className="relative group w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search Symbol..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-950 border border-gray-800 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-all placeholder-gray-600"
                            />
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            {/* Import Button */}
                            <button
                                onClick={() => setIsImportModalOpen(true)}
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold rounded-lg shadow-lg shadow-indigo-500/20 transition-all border border-indigo-500/50"
                            >
                                <Upload className="w-4 h-4" />
                                <span>Import</span>
                            </button>

                            {/* Export Button */}
                            <button
                                onClick={handleExportCSV}
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs sm:text-sm font-medium rounded-lg border border-gray-700 transition-all"
                            >
                                <Download className="w-4 h-4" />
                                <span>Export</span>
                            </button>
                        </div>
                    </div>
                </div>

                {isImportModalOpen && (
                    <ImportModal
                        onClose={() => setIsImportModalOpen(false)}
                        onImportSuccess={() => {
                            fetchTrades();
                            setIsImportModalOpen(false);
                        }}
                        onUpdate={onUpdate}
                    />
                )}

                {/* DATA TABLE */}
                <div className="flex-1 overflow-auto p-2 sm:p-6">
                    {selectedIds.length > 0 && (
                        <div className="mb-4 bg-gray-900 border border-gray-800 rounded-xl p-3 flex justify-between items-center shadow-lg">
                            <span className="text-sm font-medium text-gray-300">
                                {selectedIds.length} trade{selectedIds.length > 1 ? 's' : ''} selected
                            </span>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setSelectedIds([])}
                                    className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleBulkDelete}
                                    className="px-3 py-1.5 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors flex items-center gap-1"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Delete Selected
                                </button>
                            </div>
                        </div>
                    )}
                    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-xl">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-950 text-gray-500 text-[10px] sm:text-xs font-mono uppercase sticky top-0 z-10">
                                <tr>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium text-center w-12">
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.length === filteredTrades.length && filteredTrades.length > 0}
                                            onChange={toggleAll}
                                            className="w-4 h-4 rounded border-gray-700 bg-gray-900 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-gray-900 cursor-pointer"
                                        />
                                    </th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium">Date</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium">Sym</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium hidden md:table-cell">Img</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium hidden md:table-cell">Strategy</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium hidden sm:table-cell">Type</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium hidden md:table-cell">Entry</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium hidden md:table-cell">Exit</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium hidden md:table-cell">Qty</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium text-right">Net P&L</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium hidden sm:table-cell">Status</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium w-1/4 hidden lg:table-cell">Notes</th>
                                    <th className="p-3 sm:p-4 border-b border-gray-800 font-medium text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm text-gray-300 divide-y divide-gray-800">
                                {loading ? (
                                    <tr>
                                        <td colSpan="11" className="p-8 text-center text-gray-500 animate-pulse">Loading trade history...</td>
                                    </tr>
                                ) : filteredTrades.length === 0 ? (
                                    <tr>
                                        <td colSpan="11" className="p-12 text-center text-gray-600 italic">
                                            {searchTerm ? `No trades found for "${searchTerm}"` : "No trades recorded yet."}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredTrades.map((trade) => {
                                        const fees = trade.fees || 0;
                                        const netPnl = trade.pnl - fees;
                                        const isWinTurnedLoss = trade.pnl > 0 && netPnl < 0;

                                        return (
                                            <tr key={trade._id} className={`hover:bg-gray-800/50 transition-colors group ${selectedIds.includes(trade._id) ? 'bg-indigo-900/10' : ''}`}>
                                                <td className="p-3 sm:p-4 text-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.includes(trade._id)}
                                                        onChange={() => toggleOne(trade._id)}
                                                        className="w-4 h-4 rounded border-gray-700 bg-gray-900 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-gray-900 cursor-pointer"
                                                    />
                                                </td>
                                                <td className="p-3 sm:p-4 text-gray-500 font-mono text-[10px] sm:text-xs">
                                                    {new Date(trade.date).toLocaleDateString()}
                                                    <div className="flex items-center gap-2 mt-1 hidden md:flex">
                                                        <span className="text-gray-600">{new Date(trade.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        {trade.isDisciplineBreach && (
                                                            <span title="Discipline Breach" className="text-red-500 text-sm">☠️</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="p-3 sm:p-4 font-bold text-white text-xs sm:text-sm">{trade.symbol}</td>
                                                <td className="p-3 sm:p-4 hidden md:table-cell">
                                                    {trade.screenshot ? (
                                                        <button
                                                            onClick={() => setSelectedImage(trade.screenshot)}
                                                            className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-md hover:bg-indigo-500 hover:text-white transition-colors"
                                                            title="View Screenshot"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>
                                                    ) : (
                                                        <span className="text-gray-800">-</span>
                                                    )}
                                                </td>
                                                <td className="p-3 sm:p-4 hidden md:table-cell">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-900/30 text-blue-200 border border-blue-800">
                                                        {trade.strategy || 'General'}
                                                    </span>
                                                </td>
                                                <td className="p-3 sm:p-4 hidden sm:table-cell">
                                                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold ${trade.type === 'LONG'
                                                        ? 'bg-blue-900/20 text-blue-400 border border-blue-900/50'
                                                        : 'bg-orange-900/20 text-orange-400 border border-orange-900/50'
                                                        }`}>
                                                        {trade.type === 'LONG' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                                        {trade.type}
                                                    </span>
                                                </td>
                                                <td className="p-3 sm:p-4 font-mono text-gray-400 text-xs hidden md:table-cell">{trade.entry}</td>
                                                <td className="p-3 sm:p-4 font-mono text-gray-400 text-xs hidden md:table-cell">{trade.exit}</td>
                                                <td className="p-3 sm:p-4 font-mono text-gray-400 text-xs hidden md:table-cell">{trade.qty}</td>
                                                <td className={`p-3 sm:p-4 text-right font-mono font-bold text-xs sm:text-sm ${netPnl >= 0 ? 'text-emerald-500' : 'text-red-500'}`}
                                                    title={`Gross: $${trade.pnl.toFixed(2)} - Fees: $${fees.toFixed(2)}`}>
                                                    {netPnl > 0 ? '+' : ''}{formatCurrency(Number(netPnl), user?.currency || 'USD')}
                                                </td>
                                                <td className="p-3 sm:p-4 hidden sm:table-cell">
                                                    <span className={`inline-block px-2 py-1 rounded-full text-[10px] font-bold ${netPnl >= 0
                                                        ? 'bg-emerald-500/10 text-emerald-500'
                                                        : 'bg-red-500/10 text-red-500'
                                                        }`}>
                                                        {netPnl >= 0 ? 'WIN' : 'LOSS'}
                                                    </span>
                                                    {isWinTurnedLoss && (
                                                        <span className="text-[10px] text-red-500 block mt-1 opacity-75">
                                                            (Fees -${fees.toFixed(0)})
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-3 sm:p-4 text-gray-500 text-[10px] italic max-w-xs truncate hidden lg:table-cell" title={trade.notes}>
                                                    {trade.notes || '-'}
                                                </td>
                                                <td className="p-3 sm:p-4 text-center">
                                                    <button
                                                        onClick={() => handleDeleteTrade(trade._id)}
                                                        className="p-3 sm:p-2 text-gray-600 hover:text-red-500 hover:bg-red-900/20 rounded-lg transition-all"
                                                        title="Delete Trade"
                                                    >
                                                        <Trash2 className="w-5 h-5 sm:w-4 sm:h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>


                {/* LIGHTBOX MODAL */}
                {
                    selectedImage && (
                        <div
                            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
                            onClick={() => setSelectedImage(null)}
                        >
                            <button
                                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                                onClick={() => setSelectedImage(null)}
                            >
                                <X className="w-8 h-8" />
                            </button>
                            <img
                                src={selectedImage}
                                alt="Trade Screenshot"
                                className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl border border-gray-800"
                                onClick={(e) => e.stopPropagation()} // Prevent close when clicking image
                            />
                        </div>
                    )
                }
            </main >
        </div >
    );
};

export default Journal;
