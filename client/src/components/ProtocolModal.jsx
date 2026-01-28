import { useState, useEffect } from 'react';
import { X, CheckSquare, ShieldCheck, Lock, Trash2, Plus } from 'lucide-react';
import { format } from 'date-fns';
import api from '../api';
import { DEFAULT_CHECKLIST } from '../utils/constants';

const ProtocolModal = ({ isOpen, onClose, user, isUnlocked, onSuccess, preventClose }) => {
    const [checklist, setChecklist] = useState(DEFAULT_CHECKLIST);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // We only need basic data for the modal to function as a "Lock Screen"
    const [entryData, setEntryData] = useState(null);
    const [signatureText, setSignatureText] = useState("");

    useEffect(() => {
        if (isOpen && user) {
            fetchTodayEntry();
        }
    }, [isOpen, user]);

    const fetchTodayEntry = async () => {
        setLoading(true);
        try {
            const dateStr = format(new Date(), 'yyyy-MM-dd');
            const res = await api.get(`/journal?date=${dateStr}`);

            if (res.data) {
                setEntryData(res.data);
                if (res.data.checklist && res.data.checklist.length > 0) {
                    setChecklist(res.data.checklist);
                } else {
                    setChecklist(DEFAULT_CHECKLIST);
                }
            } else {
                setEntryData(null);
                setChecklist(DEFAULT_CHECKLIST);
            }
            setSignatureText(""); // Reset signature on open/fetch
        } catch (err) {
            console.error("Failed to fetch protocol data", err);
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = (id) => {
        setChecklist(checklist.map(item =>
            item.id === id ? { ...item, isChecked: !item.isChecked } : item
        ));
    };

    const handleAddRule = () => {
        const newRule = {
            id: Date.now().toString(),
            label: 'New Rule',
            isChecked: false
        };
        setChecklist([...checklist, newRule]);
    };

    const handleDeleteRule = (id, e) => {
        e.stopPropagation(); // Prevent toggling when deleting
        setChecklist(checklist.filter(item => item.id !== id));
    };

    const handleEditRule = (id, newLabel) => {
        setChecklist(checklist.map(item =>
            item.id === id ? { ...item, label: newLabel } : item
        ));
    };

    const handleAuthorize = async () => {
        setSubmitting(true);
        try {
            const dateStr = format(new Date(), 'yyyy-MM-dd');

            // Construct payload - preserve existing data if any, or defaults
            const payload = {
                date: dateStr,
                checklist: checklist,
                // Preserve other fields if they exist, otherwise default
                morningPlan: entryData?.morningPlan || '',
                eveningReview: entryData?.eveningReview || '',
                mood: entryData?.mood || null,
                dailyGrade: entryData?.dailyGrade || null
            };

            await api.post('/journal', payload);

            if (onSuccess) {
                onSuccess();
            }

            // Calculate Validity Locally
            const isComplete = checklist.length > 0 && checklist.every(c => c.isChecked) && signatureText === "I ACCEPT THE RISK";

            if (isComplete) {
                // Success State
                alert("Session Authorized 🚀");
                onClose();
            } else {
                // Incomplete Save (Locked State)
                alert("Progress Saved. Session is now LOCKED 🔒. Complete all steps to enter.");
                // DO NOT CLOSE
            }

        } catch (err) {
            console.error("Failed to authorize session", err);
            alert("Failed to save protocol. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Requirements: ALL items must be checked to unlock
    const completedCount = checklist.filter(c => c.isChecked).length;
    const progress = (completedCount / checklist.length) * 100;
    const isReadyToUnlock = checklist.length > 0 && checklist.every(c => c.isChecked) && signatureText === "I ACCEPT THE RISK";

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <div className="bg-neutral-900 border border-neutral-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-300">

                {/* Header */}
                <div className="p-6 border-b border-neutral-800 bg-neutral-900 sticky top-0 z-10">
                    <div className="flex items-center justify-between mb-2">
                        <h2 id="tour-modal-header" className="text-xl font-bold text-white flex items-center gap-2">
                            <ShieldCheck className={`w-6 h-6 ${isUnlocked ? 'text-emerald-500' : 'text-indigo-500'}`} />
                            Pre-Flight Protocol
                        </h2>
                        {!isUnlocked && (
                            <div className="text-xs bg-red-900/30 text-red-400 border border-red-900/50 px-2 py-1 rounded flex items-center gap-1">
                                <Lock className="w-3 h-3" />
                                SESSION LOCKED
                            </div>
                        )}
                        {!preventClose && (
                            <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                    <p className="text-sm text-neutral-400">
                        {isUnlocked
                            ? "Session is authorized. You can update your checklist here."
                            : "Complete the checklist to unlock the trading terminal."}
                    </p>

                    {/* Progress Bar */}
                    <div className="w-full bg-neutral-800 h-1.5 mt-4 rounded-full overflow-hidden">
                        <div
                            className={`h-full transition-all duration-500 ease-out ${isReadyToUnlock ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Content */}
                <div id="tour-modal-checklist" className="flex-1 overflow-y-auto p-6 space-y-3 pb-6">
                    {loading ? (
                        <div className="text-center py-10 text-neutral-500">Loading protocol...</div>
                    ) : (
                        <>
                            {checklist.map(item => (
                                <div
                                    key={item.id}
                                    className={`
                                        group flex items-center gap-4 p-4 rounded-xl border transition-all duration-200
                                        ${item.isChecked
                                            ? 'bg-indigo-500/10 border-indigo-500/30 shadow-[0_0_15px_-5px_rgba(99,102,241,0.2)]'
                                            : 'bg-neutral-800/30 border-neutral-800 hover:bg-neutral-800 hover:border-neutral-700'}
                                    `}
                                >
                                    <div
                                        onClick={() => handleToggle(item.id)}
                                        className={`
                                            cursor-pointer w-6 h-6 rounded flex items-center justify-center border transition-all flex-shrink-0
                                            ${item.isChecked
                                                ? 'bg-indigo-500 border-indigo-500 text-white'
                                                : 'bg-transparent border-neutral-600 text-transparent'}
                                        `}
                                    >
                                        <CheckSquare className="w-4 h-4" />
                                    </div>

                                    <input
                                        type="text"
                                        value={item.label}
                                        onChange={(e) => handleEditRule(item.id, e.target.value)}
                                        className={`
                                            flex-1 bg-transparent border-none outline-none font-medium px-2 py-1 rounded
                                            focus:bg-black/20 focus:ring-1 focus:ring-indigo-500/50
                                            ${item.isChecked ? 'text-white' : 'text-neutral-400'}
                                        `}
                                    />

                                    <button
                                        onClick={(e) => handleDeleteRule(item.id, e)}
                                        className="opacity-0 group-hover:opacity-100 text-neutral-600 hover:text-red-500 transition-all p-1"
                                        title="Delete Rule"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}

                            <button
                                id="tour-protocol-add"
                                onClick={handleAddRule}
                                className="w-full py-3 border-2 border-dashed border-neutral-800 rounded-xl text-neutral-500 hover:border-neutral-700 hover:text-neutral-400 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                            >
                                <Plus className="w-4 h-4" />
                                Add Custom Rule
                            </button>
                        </>
                    )}

                    {/* Final Commitment Section */}
                    {/* Final Commitment Section */}
                    <div className="pt-4 border-t border-neutral-800">
                        <div id="tour-modal-signature" className="mb-4">
                            <h3 className="text-sm font-bold text-neutral-400 mb-2 uppercase tracking-wider">Final Commitment</h3>
                            <p className="text-xs text-neutral-500 mb-3">
                                To authorize this trading session, type the phrase: <strong className="text-neutral-300">I ACCEPT THE RISK</strong>
                            </p>
                            <input
                                type="text"
                                value={signatureText}
                                onChange={(e) => setSignatureText(e.target.value)}
                                placeholder="Type 'I ACCEPT THE RISK' here..."
                                className={`
                                    w-full bg-neutral-900 border-2 rounded-lg px-4 py-3 text-center font-mono text-sm mb-4
                                    focus:outline-none transition-all duration-300 placeholder:text-neutral-700
                                    ${signatureText === "I ACCEPT THE RISK"
                                        ? "border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_-5px_rgba(16,185,129,0.3)]"
                                        : "border-neutral-800 text-neutral-300 focus:border-neutral-700"}
                                `}
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-neutral-800 bg-neutral-900 sticky bottom-0 z-10">
                    <button
                        id="tour-modal-button"
                        onClick={handleAuthorize}
                        disabled={loading || submitting}
                        className={`
                            w-full py-4 rounded-xl font-bold tracking-wider transition-all shadow-lg flex items-center justify-center gap-2
                            ${isReadyToUnlock
                                ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-900/20'
                                : 'bg-amber-700/50 hover:bg-amber-600/50 text-amber-200 border border-amber-500/30'}
                        `}
                    >
                        {submitting ? (
                            "PROCESSING..."
                        ) : isReadyToUnlock ? (
                            isUnlocked ? "UPDATE PROTOCOL" : (
                                <>
                                    <ShieldCheck className="w-5 h-5" />
                                    AUTHORIZE SESSION
                                </>
                            )
                        ) : (
                            <>
                                <Lock className="w-4 h-4" />
                                SAVE PROGRESS (LOCK SESSION)
                            </>
                        )}
                    </button>
                    {!isReadyToUnlock && !isUnlocked && (
                        <p className="text-center text-xs text-neutral-600 mt-3">
                            Check all items to proceed.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProtocolModal;
