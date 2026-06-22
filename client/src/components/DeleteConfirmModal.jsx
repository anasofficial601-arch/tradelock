import { Trash2, AlertTriangle, X } from 'lucide-react';
import { useEffect, useState } from 'react';

// A reusable confirmation modal for dangerous actions
const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Delete', isDeleting = false }) => {

    // Prevent scrolling when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
                onClick={!isDeleting ? onClose : undefined}
            ></div>

            {/* Modal Content */}
            <div className="relative bg-neutral-900 border border-red-500/30 rounded-2xl w-full max-w-md p-6 shadow-2xl shadow-red-900/20 transform transition-all scale-100">

                {/* Header Icon */}
                <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-4 mx-auto border border-red-500/20">
                    <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>

                {/* Text Content */}
                <div className="text-center mb-8">
                    <h3 className="text-xl font-bold text-white mb-2">
                        {title || 'Are you absolutely sure?'}
                    </h3>
                    <p className="text-neutral-400 text-sm leading-relaxed">
                        {message || 'This action cannot be undone. This will permanently delete your data from our servers.'}
                    </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        disabled={isDeleting}
                        className="flex-1 py-3 px-4 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isDeleting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                <span>Deleting...</span>
                            </>
                        ) : (
                            <>
                                <Trash2 className="w-4 h-4" />
                                <span>{confirmText}</span>
                            </>
                        )}
                    </button>
                </div>

                {/* Close Button (Top Right) */}
                {!isDeleting && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>
        </div>
    );
};

export default DeleteConfirmModal;
