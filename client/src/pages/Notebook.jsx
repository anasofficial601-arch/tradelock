import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Save, Calendar as CalendarIcon, Check, ArrowLeft, ArrowRight, Plus, Trash2, Lock } from 'lucide-react';
import { format, isBefore, startOfDay } from 'date-fns';
import Sidebar from '../components/Sidebar';
import RichEditor from '../components/RichEditor';
import api from '../api';

import { DEFAULT_CHECKLIST } from '../utils/constants';

const Notebook = ({ user }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    // Default to today's date if not provided in URL
    const urlDate = searchParams.get('date');
    const [date, setDate] = useState(urlDate ? new Date(urlDate) : new Date());

    // Historical Lock Logic: Locked if date is strictly before today (start of day comparison)
    const isPastDate = isBefore(startOfDay(date), startOfDay(new Date()));

    const [checklist, setChecklist] = useState(DEFAULT_CHECKLIST);
    const [mood, setMood] = useState(null);
    const [dailyGrade, setDailyGrade] = useState(null);
    const [morningPlan, setMorningPlan] = useState('');
    const [eveningReview, setEveningReview] = useState('');

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Edit State for Checklist
    const [editingId, setEditingId] = useState(null);
    const [editValue, setEditValue] = useState('');

    const moods = ['Focused', 'Anxious', 'Tired', 'Confident', 'Frustrated'];
    const grades = ['A', 'B', 'C', 'F'];

    useEffect(() => {
        if (user) {
            fetchEntry();
        }
    }, [user, date]);

    const fetchEntry = async () => {
        setLoading(true);
        try {
            const dateStr = format(date, 'yyyy-MM-dd');
            // Update URL without reloading
            setSearchParams({ date: dateStr });

            const res = await api.get(`/journal?date=${dateStr}`);
            if (res.data) {
                setMorningPlan(res.data.morningPlan || '');
                setEveningReview(res.data.eveningReview || '');
                setMood(res.data.mood || null);
                setDailyGrade(res.data.dailyGrade || null);

                // Smart Defaults Logic
                if (Array.isArray(res.data.checklist) && res.data.checklist.length > 0) {
                    setChecklist(res.data.checklist);
                } else {
                    // Start fresh with Default Pack
                    setChecklist(DEFAULT_CHECKLIST.map(i => ({ ...i })));
                }

            } else {
                // Reset to defaults for new day
                setMorningPlan('');
                setEveningReview('');
                setChecklist(DEFAULT_CHECKLIST.map(i => ({ ...i })));
                setMood(null);
                setDailyGrade(null);
            }
        } catch (err) {
            console.error("Failed to fetch journal entry", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const dateStr = format(date, 'yyyy-MM-dd');
            console.log('Sending:', { mood, dailyGrade, checklist });
            await api.post('/journal', {
                date: dateStr,
                morningPlan,
                eveningReview,
                checklist,
                mood,
                dailyGrade
            });
            alert('Notebook Saved!');
        } catch (err) {
            console.error("Failed to save notebook", err);
            alert('Failed to save.');
        } finally {
            setSaving(false);
        }
    };

    // Checklist Handlers
    const toggleCheck = (id) => {
        if (isPastDate) return; // Locked
        setChecklist(checklist.map(item =>
            item.id === id ? { ...item, isChecked: !item.isChecked } : item
        ));
    };

    const startEditing = (item) => {
        if (isPastDate) return; // Locked
        setEditingId(item.id);
        setEditValue(item.label);
    };

    const saveEdit = (id) => {
        if (!editValue.trim()) return;
        setChecklist(checklist.map(item =>
            item.id === id ? { ...item, label: editValue } : item
        ));
        setEditingId(null);
    };

    const deleteRule = (id) => {
        if (isPastDate) return; // Locked
        if (confirm('Delete this rule?')) {
            setChecklist(checklist.filter(item => item.id !== id));
        }
    };

    const addRule = () => {
        if (isPastDate) return; // Locked
        const newRule = {
            id: Date.now().toString(),
            label: 'New Trading Rule',
            isChecked: false
        };
        setChecklist([...checklist, newRule]);
        setEditingId(newRule.id);
        setEditValue('New Trading Rule');
    };

    const handleDateChange = (days) => {
        const newDate = new Date(date);
        newDate.setDate(date.getDate() + days);
        setDate(newDate);
    };

    return (
        <div className="flex h-screen bg-black text-white font-sans selection:bg-emerald-500/30 overflow-hidden">
            <Sidebar user={user} />

            <div className="flex-1 flex flex-col h-full min-h-screen overflow-hidden relative ml-0 lg:ml-20 pb-20 lg:pb-0">
                {/* Header / Date Navigation */}
                <div className="w-full py-4 px-4 sm:px-8 border-b border-neutral-800 bg-neutral-900/50 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md z-10">
                    <div className="flex items-center gap-3 sm:gap-4 text-center sm:text-left">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 hidden sm:block">
                            <CalendarIcon size={20} />
                        </div>
                        <div>
                            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                                {format(date, 'EEEE, MMMM do, yyyy')}
                            </h1>
                            <p className="text-[10px] sm:text-xs text-neutral-500 font-medium uppercase tracking-wider">Daily Protocol & Review</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={() => handleDateChange(-1)} className="p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors">
                            <ArrowLeft size={18} />
                        </button>
                        <button onClick={() => setDate(new Date())} className="px-3 sm:px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs sm:text-sm font-medium rounded-lg transition-colors">
                            Today
                        </button>
                        <button onClick={() => handleDateChange(1)} className="p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors">
                            <ArrowRight size={18} />
                        </button>
                        <div className="h-6 w-px bg-neutral-800 mx-1 sm:mx-2"></div>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 px-4 sm:px-6 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs sm:text-sm font-bold rounded-lg shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Save size={16} />
                            <span className="hidden sm:inline">{saving ? 'Saving...' : 'Save Entry'}</span>
                            <span className="sm:hidden">{saving ? '...' : 'Save'}</span>
                        </button>
                    </div>
                </div>

                {/* Main Content - 1 column on mobile, 2 on lg */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-8">
                    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 pb-12">

                        {/* TOP LEFT: Dynamic Pre-Flight Check */}
                        <div className={`
                            bg-neutral-900/30 border border-neutral-800 rounded-2xl p-6 transition-colors flex flex-col relative
                            ${!isPastDate ? 'hover:border-neutral-700' : ''}
                        `}>
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="text-sm font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)] ${isPastDate ? 'bg-neutral-500 shadow-none' : 'bg-blue-500'}`}></span>
                                    Pre-Flight Check
                                    {isPastDate && (
                                        <span className="flex items-center gap-1 text-[10px] bg-neutral-800 px-2 py-0.5 rounded text-neutral-400 ml-2 border border-neutral-700">
                                            <Lock size={10} />
                                            Locked
                                        </span>
                                    )}
                                </h2>
                                {!isPastDate && (
                                    <button
                                        onClick={addRule}
                                        className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 transition-all"
                                        title="Add New Rule"
                                    >
                                        <Plus size={14} />
                                    </button>
                                )}
                            </div>

                            <div className="space-y-2 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                                {checklist.map((item) => (
                                    <div
                                        key={item.id}
                                        className={`
                                            flex items-center gap-3 group p-2 rounded-lg border border-transparent transition-all
                                            ${!isPastDate ? 'hover:bg-neutral-800/50 hover:border-neutral-800' : 'opacity-75'}
                                        `}
                                    >
                                        <div
                                            onClick={() => toggleCheck(item.id)}
                                            className={`
                                                w-5 h-5 rounded border flex items-center justify-center transition-all duration-300 shrink-0
                                                ${!isPastDate ? 'cursor-pointer' : 'cursor-not-allowed'}
                                                ${item.isChecked
                                                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-900/20'
                                                    : 'bg-neutral-950 border-neutral-700'}
                                                ${!isPastDate && !item.isChecked ? 'group-hover:border-blue-500/50' : ''}
                                            `}
                                        >
                                            {item.isChecked && <Check size={12} strokeWidth={3} />}
                                        </div>

                                        {editingId === item.id && !isPastDate ? (
                                            <input
                                                autoFocus
                                                type="text"
                                                value={editValue}
                                                onChange={(e) => setEditValue(e.target.value)}
                                                onBlur={() => saveEdit(item.id)}
                                                onKeyDown={(e) => e.key === 'Enter' && saveEdit(item.id)}
                                                className="flex-1 bg-neutral-950 border border-blue-500/50 rounded px-2 py-1 text-sm text-white focus:outline-none"
                                            />
                                        ) : (
                                            <span
                                                onClick={() => startEditing(item)}
                                                className={`
                                                    flex-1 text-sm font-medium transition-colors
                                                    ${isPastDate ? 'cursor-default text-neutral-500' : 'cursor-text'}
                                                    ${!isPastDate && item.isChecked ? 'text-white' : ''}
                                                    ${!isPastDate && !item.isChecked ? 'text-neutral-500 group-hover:text-neutral-300' : ''}
                                                `}
                                            >
                                                {item.label}
                                            </span>
                                        )}

                                        {!isPastDate && (
                                            <button
                                                onClick={() => deleteRule(item.id)}
                                                className="opacity-0 group-hover:opacity-100 p-1.5 text-neutral-600 hover:text-red-500 transition-all"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {checklist.length === 0 && (
                                <div className="text-center py-8 text-neutral-600 text-xs italic">
                                    No rules set. Click + to add one.
                                </div>
                            )}
                        </div>

                        {/* TOP RIGHT: Session Performance */}
                        <div className={`
                            bg-neutral-900/30 border rounded-2xl p-6 transition-all duration-500 flex flex-col justify-between
                            ${dailyGrade === 'A' ? 'border-emerald-500/30 shadow-[0_0_30px_-10px_rgba(16,185,129,0.1)]' :
                                dailyGrade === 'F' ? 'border-red-500/30 shadow-[0_0_30px_-10px_rgba(239,68,68,0.1)]' :
                                    'border-neutral-800 hover:border-neutral-700'}
                        `}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <h2 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)] ${dailyGrade === 'F' ? 'bg-red-500 shadow-red-500/50' : 'bg-emerald-500'}`}></span>
                                        Session Performance
                                    </h2>
                                    <p className="text-xs text-neutral-600">Grade your execution & psychology</p>
                                </div>
                                {/* Grade Selector */}
                                <div className="flex flex-wrap gap-1.5 bg-neutral-950 p-1.5 rounded-xl border border-neutral-800 mt-4 sm:mt-0">
                                    {grades.map((g) => (
                                        <button
                                            key={g}
                                            onClick={() => setDailyGrade(g)}
                                            className={`
                                                w-8 h-8 sm:w-10 sm:h-10 rounded-lg text-base sm:text-lg font-bold font-mono transition-all
                                                ${dailyGrade === g
                                                    ? (g === 'A' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/20' :
                                                        g === 'F' ? 'bg-red-500 text-white shadow-lg shadow-red-900/20' :
                                                            'bg-neutral-700 text-white')
                                                    : 'text-neutral-600 hover:text-neutral-300 hover:bg-neutral-800'}
                                            `}
                                        >
                                            {g}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Mood Selector */}
                            <div className="mt-8">
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3 block">Session Mood</label>
                                <div className="flex flex-wrap gap-2">
                                    {moods.map((m) => (
                                        <button
                                            key={m}
                                            onClick={() => setMood(m)}
                                            className={`
                                                px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                                                ${mood === m
                                                    ? 'bg-purple-500/10 border-purple-500 text-purple-400 shadow-[0_0_15px_-5px_rgba(168,85,247,0.3)]'
                                                    : 'bg-neutral-950 border-neutral-800 text-neutral-500 hover:border-neutral-700 hover:text-neutral-300'}
                                            `}
                                        >
                                            {m}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* BOTTOM LEFT: Morning Plan */}
                        <div className="bg-neutral-900/30 border border-neutral-800 rounded-2xl p-1 flex flex-col focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all h-96 lg:h-auto">
                            <div className="flex items-center gap-2 px-5 py-4 border-b border-neutral-800/50">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Morning Pre-Market Plan</h2>
                            </div>
                            <div className="flex-1 w-full bg-transparent overflow-hidden">
                                <RichEditor
                                    content={morningPlan}
                                    onChange={setMorningPlan}
                                    placeholder="What is your trading plan for today? Identify setup, entry, and exit criteria..."
                                />
                            </div>
                        </div>

                        {/* BOTTOM RIGHT: Post-Market Review */}
                        <div className="bg-neutral-900/30 border border-neutral-800 rounded-2xl p-1 flex flex-col focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all h-96 lg:h-auto">
                            <div className="flex items-center gap-2 px-5 py-4 border-b border-neutral-800/50">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                                <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Post-Market Review</h2>
                            </div>
                            <div className="flex-1 w-full bg-transparent overflow-hidden">
                                <RichEditor
                                    content={eveningReview}
                                    onChange={setEveningReview}
                                    placeholder="How did you execute? Did you follow your plan? What can be improved?"
                                />
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default Notebook;
