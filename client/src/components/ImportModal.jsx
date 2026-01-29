import { useState } from 'react';
import { Upload, X, ArrowRight, Check, AlertCircle, FileText, Calendar, Settings } from 'lucide-react';
import { parse, isValid, format } from 'date-fns';
import api from '../api';

const DATE_FORMATS = [
    { label: 'YYYY-MM-DD (ISO)', value: 'yyyy-MM-dd', example: '2026-01-31' },
    { label: 'MM/DD/YYYY (US)', value: 'MM/dd/yyyy', example: '01/31/2026' },
    { label: 'DD/MM/YYYY (Global)', value: 'dd/MM/yyyy', example: '31/01/2026' },
];

const DB_FIELDS = [
    { key: 'date', label: 'Date', required: true },
    { key: 'symbol', label: 'Symbol', required: true },
    { key: 'type', label: 'Type (Long/Short)', required: true },
    { key: 'strategy', label: 'Strategy', required: false },
    { key: 'price', label: 'Entry Price', required: true },
    { key: 'qty', label: 'Quantity', required: true },
    { key: 'exit', label: 'Exit Price', required: true },
    { key: 'fees', label: 'Fees/Comm', required: false },
    { key: 'notes', label: 'Notes', required: false },
];

const ImportModal = ({ onClose, onImportSuccess }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [rawData, setRawData] = useState([]);
    const [csvHeaders, setCsvHeaders] = useState([]);

    // Configuration State
    const [dateFormat, setDateFormat] = useState(DATE_FORMATS[0].value);
    const [columnMapping, setColumnMapping] = useState({});

    // Step 1: Handle File Upload
    const handleFileUpload = async (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        setFile(selectedFile);
        setLoading(true);

        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const res = await api.post('/import/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.data && res.data.data.length > 0) {
                // Trim headers and row keys
                const cleanData = res.data.data.map(row => {
                    const newRow = {};
                    Object.keys(row).forEach(key => {
                        newRow[key.trim()] = row[key];
                    });
                    return newRow;
                });

                setRawData(cleanData);
                // Extract headers from first row
                const headers = Object.keys(cleanData[0]);
                setCsvHeaders(headers);

                // Smart Auto-Mapping
                const autoMap = {};
                DB_FIELDS.forEach(field => {
                    const match = headers.find(h => h.toLowerCase().includes(field.key.toLowerCase()));
                    if (match) autoMap[field.key] = match;
                });
                setColumnMapping(autoMap);

                setStep(2);
            }
        } catch (error) {
            console.error("Upload failed", error);
            alert("Failed to upload file");
        } finally {
            setLoading(false);
        }
    };

    // Step 3: Parse & Preview
    const [previewData, setPreviewData] = useState([]);
    const [parseErrors, setParseErrors] = useState(0);

    const generatePreview = () => {
        let errors = 0;
        const parsed = rawData.slice(0, 5).map((row, index) => {
            const mappedRow = {};
            let rowError = false;

            DB_FIELDS.forEach(field => {
                const csvHeader = columnMapping[field.key];

                // Get value if mapped, otherwise undefined
                let value = csvHeader ? row[csvHeader] : undefined;

                // Specific Logic for Date
                if (field.key === 'date') {
                    if (csvHeader) {
                        const parsedDate = parse(value, dateFormat, new Date());
                        if (isValid(parsedDate)) {
                            mappedRow[field.key] = format(parsedDate, 'yyyy-MM-dd HH:mm');
                        } else {
                            mappedRow[field.key] = 'INVALID DATE';
                            rowError = true;
                        }
                    }
                }
                // Quantity Logic
                else if (field.key === 'qty') {
                    // Start with mapped value, ensure it's a number
                    if (value !== undefined && value !== null && value !== '') {
                        console.log('Mapping Qty using key:', csvHeader);
                        console.log('Raw Value:', value);

                        const rawQty = value;
                        const cleanQty = rawQty ? parseFloat(String(rawQty).replace(/,/g, '')) : 0;

                        mappedRow[field.key] = cleanQty;
                    }
                }
                // Type Logic
                else if (field.key === 'type') {
                    const rawType = value?.toString().toUpperCase() || '';
                    let cleanType = 'LONG'; // Default
                    if (rawType.includes('SHORT') || rawType.includes('SELL')) cleanType = 'SHORT';
                    mappedRow[field.key] = cleanType;
                }
                // Strategy Logic
                else if (field.key === 'strategy') {
                    mappedRow[field.key] = value || 'General';
                }
                // Normal Fields
                else if (csvHeader) {
                    mappedRow[field.key] = value;
                }
            });

            if (rowError) errors++;
            return { ...mappedRow, _error: rowError, _originalIndex: index };
        });

        setPreviewData(parsed);
        setParseErrors(errors);
        setStep(3);
    };

    // Final Submission
    const confirmImport = async () => {
        setLoading(true);
        try {
            // Process ALL data
            const fullPayload = rawData.map(row => {
                const trade = {};
                DB_FIELDS.forEach(field => {
                    const csvHeader = columnMapping[field.key];
                    if (csvHeader) {
                        let value = row[csvHeader];
                        if (field.key === 'date') {
                            const parsedDate = parse(value, dateFormat, new Date());
                            if (isValid(parsedDate)) {
                                trade[field.key] = parsedDate; // Send Date Object
                            }
                        } else {
                            trade[field.key] = value;
                        }
                    }
                });

                // Map frontend keys to backend expected keys
                // Backend expects: symbol, type, entry, exit, qty, strategy, fees, notes, date

                // logic for type
                const rawType = trade.type?.toString().toUpperCase() || '';
                let cleanType = 'LONG';
                if (rawType.includes('SHORT') || rawType.includes('SELL')) cleanType = 'SHORT';

                // logic for quantity (Brute Force to match Preview)
                let cleanQty = 0;
                const qtyKey = columnMapping['qty'];
                if (qtyKey) {
                    const actualQtyKey = Object.keys(row).find(k => k.trim() === qtyKey.trim());
                    const rawQty = actualQtyKey ? row[actualQtyKey] : 0;
                    cleanQty = rawQty ? parseFloat(String(rawQty).replace(/,/g, '')) : Number(rawQty || 0);
                }

                return {
                    date: trade.date,
                    symbol: trade.symbol,
                    type: cleanType,
                    entry: trade.price, // Mapped 'price' to 'entry'
                    exit: trade.exit,
                    qty: cleanQty,
                    strategy: trade.strategy || 'General',
                    fees: trade.fees,
                    notes: trade.notes
                };
            });

            const res = await api.post('/trades/bulk', fullPayload);

            if (res.data.warning) {
                alert(`WARNING: ${res.data.warning}`);
            } else if (res.data.message && res.data.message.includes('success')) {
                // Optional: Show success toast
                // alert('Import Complete!');
            }

            onImportSuccess();
            onClose();
        } catch (error) {
            console.error("Import failed", error);
            alert("Failed to import trades. Check console.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-3xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-neutral-800 bg-neutral-900">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
                            <Upload size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Import Trades</h2>
                            <p className="text-xs text-neutral-500">Step {step} of 3</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">

                    {/* STEP 1: UPLOAD */}
                    {step === 1 && (
                        <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-neutral-800 rounded-xl bg-neutral-900/50 hover:bg-neutral-800/50 hover:border-indigo-500/50 transition-all group">
                            <input
                                type="file"
                                accept=".csv"
                                onChange={handleFileUpload}
                                disabled={loading}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="p-4 bg-neutral-800 rounded-full mb-4 text-neutral-400 group-hover:text-indigo-400 group-hover:scale-110 transition-all">
                                <FileText size={32} />
                            </div>
                            <p className="text-sm font-bold text-white mb-2">Click to upload or drag and drop</p>
                            <p className="text-xs text-neutral-500">CSV files only (Max 5MB)</p>
                            {loading && <p className="mt-4 text-indigo-400 text-xs animate-pulse">Uploading & Parsing...</p>}
                        </div>
                    )}

                    {/* STEP 2: MAPPING */}
                    {step === 2 && (
                        <div className="space-y-8">
                            {/* Date Format Config */}
                            <div className="bg-neutral-800/30 border border-neutral-800 p-5 rounded-xl">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-blue-500/10 rounded text-blue-400 mt-1">
                                        <Calendar size={18} />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-sm font-bold text-white mb-1">Date Format Configuration</h3>
                                        <p className="text-xs text-neutral-500 mb-4">How are dates formatted in your CSV file? This is crucial for correct parsing.</p>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            {DATE_FORMATS.map(fmt => (
                                                <button
                                                    key={fmt.value}
                                                    onClick={() => setDateFormat(fmt.value)}
                                                    className={`
                                                        text-left p-3 rounded-lg border text-sm transition-all
                                                        ${dateFormat === fmt.value
                                                            ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                                                            : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-600'}
                                                    `}
                                                >
                                                    <div className="font-bold">{fmt.label}</div>
                                                    <div className="text-[10px] opacity-60">Ex: {fmt.example}</div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Column Mapping */}
                            <div>
                                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                                    <Settings size={16} className="text-neutral-500" />
                                    Map Columns
                                </h3>
                                <div className="grid gap-3">
                                    {DB_FIELDS.map(field => (
                                        <div key={field.key} className="grid grid-cols-12 gap-4 items-center p-3 bg-neutral-900 border border-neutral-800 rounded-lg">
                                            <div className="col-span-4 text-sm text-neutral-300 font-medium">
                                                {field.label} {field.required && <span className="text-red-500">*</span>}
                                            </div>
                                            <div className="col-span-1 text-center text-neutral-600">
                                                <ArrowRight size={14} />
                                            </div>
                                            <div className="col-span-7">
                                                <select
                                                    value={columnMapping[field.key] || ''}
                                                    onChange={(e) => setColumnMapping({ ...columnMapping, [field.key]: e.target.value })}
                                                    className="w-full bg-neutral-950 border border-neutral-700 rounded px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                                                >
                                                    <option value="">-- Select CSV Header --</option>
                                                    {csvHeaders.map(h => (
                                                        <option key={h} value={h}>{h}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: PREVIEW */}
                    {step === 3 && (
                        <div className="space-y-4">
                            {parseErrors > 0 && (
                                <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center gap-3 text-red-400 text-sm">
                                    <AlertCircle size={18} />
                                    <span>Found <b>{parseErrors}</b> rows with invalid dates. Please go back and check your Date Format setting.</span>
                                </div>
                            )}

                            <div className="border border-neutral-800 rounded-xl overflow-hidden">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-neutral-950 text-neutral-500 font-medium">
                                        <tr>
                                            {DB_FIELDS.map(f => (
                                                <th key={f.key} className="p-3 border-b border-neutral-800">{f.label}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-800 text-neutral-300">
                                        {previewData.map((row, i) => (
                                            <tr key={i} className={row._error ? 'bg-red-900/10' : ''}>
                                                {DB_FIELDS.map(f => (
                                                    <td key={f.key} className="p-3">
                                                        {f.key === 'date' && row._error
                                                            ? <span className="text-red-500 font-bold text-xs">INVALID</span>
                                                            : row[f.key]
                                                        }
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-xs text-neutral-500 text-center">Showing first 5 rows of {rawData.length} records</p>
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="p-6 border-t border-neutral-800 bg-neutral-900/50 flex justify-end gap-3">
                    {step > 1 && (
                        <button
                            onClick={() => setStep(step - 1)}
                            className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white transition-colors"
                        >
                            Back
                        </button>
                    )}

                    {step === 2 && (
                        <button
                            onClick={generatePreview}
                            disabled={!DB_FIELDS.filter(f => f.required).every(f => columnMapping[f.key])}
                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-lg transition-all"
                        >
                            Preview Data
                        </button>
                    )}

                    {step === 3 && (
                        <button
                            onClick={confirmImport}
                            disabled={parseErrors > 0 || loading}
                            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-lg transition-all flex items-center gap-2"
                        >
                            {loading ? 'Importing...' : 'Confirm Import'}
                            {!loading && <Check size={16} />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImportModal;
