import { useState, useEffect } from 'react';
import { Activity, Lock, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import api from '../api';


const TradeForm = ({ onAddTrade, onUpdateTrade, initialData, isLocked, onCancelEdit, user }) => {
    // Component rendering trade execution form
    const currency = user?.currency || 'USD';
    const plan = user?.plan || 'free';

    // Helper for symbol
    const getCurrencySymbol = (code) => {
        switch (code) {
            case 'INR': return '₹';
            case 'EUR': return '€';
            case 'GBP': return '£';
            default: return '$';
        }
    };
    const currencySymbol = getCurrencySymbol(currency);
    const [symbol, setSymbol] = useState('');
    const [type, setType] = useState('LONG');
    const [entryPrice, setEntryPrice] = useState('');
    const [exitPrice, setExitPrice] = useState('');
    const [quantity, setQuantity] = useState('');
    const [notes, setNotes] = useState('');
    const [estimatedPnL, setEstimatedPnL] = useState(0);
    const [strategy, setStrategy] = useState('General');
    const [fees, setFees] = useState('');

    // Image Upload State
    const [screenshotUrl, setScreenshotUrl] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    // Populate form when initialData changes (Edit Mode)
    useEffect(() => {
        if (initialData) {
            setSymbol(initialData.symbol);
            setType(initialData.type);
            setEntryPrice(initialData.entry);
            setExitPrice(initialData.exit);
            setQuantity(initialData.qty);
            setNotes(initialData.notes || '');
            setStrategy(initialData.strategy || 'General');
            setFees(initialData.fees || '');
            setScreenshotUrl(initialData.screenshot || '');
        } else {
            // Reset if no initialData (or cancelled)
            setSymbol('');
            setType('LONG');
            setEntryPrice('');
            setExitPrice('');
            setQuantity('');
            setNotes('');
            setStrategy('General');
            setFees('');
            setScreenshotUrl('');
        }
    }, [initialData]);

    // Calculate PnL in real-time
    useEffect(() => {
        if (entryPrice && exitPrice && quantity) {
            let grossPnl = 0;
            if (type === 'LONG') {
                grossPnl = (parseFloat(exitPrice) - parseFloat(entryPrice)) * parseFloat(quantity);
            } else {
                grossPnl = (parseFloat(entryPrice) - parseFloat(exitPrice)) * parseFloat(quantity);
            }

            // Subtract fees
            const totalFees = parseFloat(fees) || 0;
            setEstimatedPnL(grossPnl - totalFees);
        } else {
            setEstimatedPnL(0);
        }
    }, [entryPrice, exitPrice, quantity, type, fees]);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setScreenshotUrl(res.data.imageUrl);
        } catch (err) {
            console.error("Upload failed", err);
            alert("Failed to upload image.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemoveImage = () => {
        setScreenshotUrl('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isLocked) return;

        const tradeData = {
            symbol,
            type,
            entry: parseFloat(entryPrice),
            exit: parseFloat(exitPrice),
            qty: parseFloat(quantity),
            strategy,
            fees: parseFloat(fees) || 0,
            notes,
            screenshot: screenshotUrl
        };

        if (initialData) {
            // Update Mode
            onUpdateTrade(initialData._id, tradeData);
        } else {
            // Add Mode
            onAddTrade(tradeData);
        }

        // Reset handled by parent or useEffect depending on flow, but clear local for now
        if (!initialData) {
            setSymbol('');
            setEntryPrice('');
            setExitPrice('');
            setQuantity('');
            setNotes('');
            setStrategy('General');
            setFees('');
            setScreenshotUrl('');
        }
    };

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 shadow-lg min-h-[650px]" id="tour-trade-form">
            <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-500" />
                {initialData ? "Edit Trade Execution" : "New Trade Execution"}
            </h3>

            <div className="relative">
                {isLocked && (
                    <div className="absolute inset-0 z-10 backdrop-blur-[2px] bg-black/50 flex flex-col items-center justify-center rounded-lg border border-red-900/30">
                        <Lock className="w-12 h-12 text-gray-500 mb-3" />
                        <span className="text-gray-400 font-bold tracking-widest text-sm mb-4">SESSION LOCKED</span>
                        <div className="text-xs text-center text-gray-500 max-w-[200px]">
                            Complete your Daily Protocol to unlock execution.
                        </div>
                    </div>
                )}
                <form onSubmit={handleSubmit} className={`space-y-4 transition-all duration-300 ${isLocked ? 'opacity-20 pointer-events-none grayscale' : ''}`}>
                    {/* Row 1: Symbol & Type */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1">SYMBOL</label>
                            <input
                                type="text"
                                value={symbol}
                                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                                className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
                                placeholder="AAPL"
                                disabled={isLocked}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1">TYPE</label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
                                disabled={isLocked}
                            >
                                <option value="LONG">LONG</option>
                                <option value="SHORT">SHORT</option>
                            </select>
                        </div>
                    </div>

                    {/* Row 2: Strategy (New) */}
                    <div>
                        <label className="block text-xs font-mono text-gray-500 mb-1">STRATEGY</label>
                        <select
                            value={strategy}
                            onChange={(e) => setStrategy(e.target.value)}
                            className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
                            disabled={isLocked}
                        >
                            <option value="General">General</option>
                            <option value="Trend Following">Trend Following</option>
                            <option value="Breakout">Breakout</option>
                            <option value="Reversal">Reversal</option>
                            <option value="Scalp">Scalp</option>
                            <option value="Gap Fill">Gap Fill</option>
                        </select>
                    </div>

                    {/* Row 3: Prices & Qty & Fees */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1">ENTRY</label>
                            <input
                                type="number"
                                step="0.01"
                                value={entryPrice}
                                onChange={(e) => setEntryPrice(e.target.value)}
                                className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
                                placeholder="0.00"
                                disabled={isLocked}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1">EXIT</label>
                            <input
                                type="number"
                                step="0.01"
                                value={exitPrice}
                                onChange={(e) => setExitPrice(e.target.value)}
                                className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
                                placeholder="0.00"
                                disabled={isLocked}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1">QTY</label>
                            <input
                                type="number"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
                                placeholder="100"
                                disabled={isLocked}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-gray-500 mb-1">FEES ({currencySymbol})</label>
                            <input
                                type="number"
                                step="0.01"
                                value={fees}
                                onChange={(e) => setFees(e.target.value)}
                                className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
                                placeholder="0.00"
                                disabled={isLocked}
                            />
                        </div>
                    </div>

                    {/* Image Upload Field */}
                    <div>
                        <label className="block text-xs font-mono text-gray-500 mb-1">CHART SCREENSHOT</label>

                        {isUploading ? (
                            <div className="w-full h-16 bg-gray-950 border border-gray-700 border-dashed rounded flex items-center justify-center text-gray-500 text-xs animate-pulse">
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Uploading...
                            </div>
                        ) : screenshotUrl ? (
                            <div className="relative w-full h-32 bg-gray-950 border border-gray-700 rounded overflow-hidden group">
                                <img src={screenshotUrl} alt="Chart Preview" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors"
                                        title="Remove Image"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="relative">
                                {plan === 'free' ? (
                                    <div className="w-full h-16 bg-gray-950 border border-gray-800 border-dashed rounded flex flex-col items-center justify-center text-gray-600 cursor-not-allowed group relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-[1px] z-0"></div>
                                        <div className="z-10 flex flex-col items-center">
                                            <div className="flex items-center gap-1 mb-1">
                                                <Lock className="w-3 h-3 text-indigo-500" />
                                                <span className="text-[10px] font-bold text-indigo-400">PRO FEATURE</span>
                                            </div>
                                            <span className="text-[10px]">Attach Charts with Pro</span>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                            id="chart-upload"
                                            disabled={isLocked}
                                        />
                                        <label
                                            htmlFor="chart-upload"
                                            className={`w-full h-16 bg-gray-950 border border-gray-700 border-dashed rounded flex flex-col items-center justify-center text-gray-500 hover:text-gray-300 hover:border-gray-500 transition-colors cursor-pointer ${isLocked ? 'cursor-not-allowed opacity-50' : ''}`}
                                        >
                                            <ImageIcon className="w-4 h-4 mb-1" />
                                            <span className="text-[10px]">Click to Attach Screenshot</span>
                                        </label>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Notes Field */}
                    <div>
                        <label className="block text-xs font-mono text-gray-500 mb-1">NOTES</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full bg-gray-950 border border-gray-700 rounded p-2 text-white font-mono focus:border-emerald-500 focus:outline-none text-xs"
                            placeholder="Trade execution details..."
                            rows="2"
                            disabled={isLocked}
                        />
                    </div>

                    {/* Estimated Net PnL Display */}
                    <div className={`p-3 rounded border flex items-center justify-between ${estimatedPnL >= 0
                        ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400'
                        : 'bg-red-950/30 border-red-500/20 text-red-400'
                        }`}>
                        <span className="text-xs font-mono uppercase">Est. Net P&L</span>
                        <span className="font-mono font-bold text-lg">
                            {estimatedPnL >= 0 ? '+' : ''}{currencySymbol}{estimatedPnL.toFixed(2)}
                        </span>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={isLocked}
                            className={`flex-1 py-3 px-4 rounded font-bold transition-all ${isLocked
                                ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                : initialData
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                }`}
                        >
                            {isLocked ? "TRADING LOCKED" : (initialData ? "UPDATE TRADE" : "EXECUTE TRADE")}
                        </button>

                        {initialData && (
                            <button
                                type="button"
                                onClick={onCancelEdit}
                                className="bg-gray-700 hover:bg-gray-600 text-white py-3 px-4 rounded font-bold transition-all"
                            >
                                CANCEL
                            </button>
                        )}
                    </div>
                </form>
            </div >
        </div >
    );
};

export default TradeForm;
