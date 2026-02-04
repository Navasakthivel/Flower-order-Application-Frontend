import React from 'react';
import { X, Download } from 'lucide-react';

const BillModal = ({ isOpen, onClose, pdfUrl, orderId }) => {
    if (!isOpen) return null;

    const handleDownload = () => {
        const a = document.createElement('a');
        a.href = pdfUrl;
        a.download = `bill_${orderId}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Modal Header */}
                <div className="bg-gray-900 text-white p-4 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="bg-rose-500 p-2 rounded-lg">
                            <span className="font-bold font-mono">PDF</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Bill Preview</h3>
                            <p className="text-gray-400 text-xs font-mono">Order #{orderId}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleDownload}
                            className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-semibold transition-all text-sm"
                        >
                            <Download size={16} />
                            Download PDF
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* PDF Viewer */}
                <div className="flex-1 bg-gray-100 relative">
                    {pdfUrl ? (
                        <iframe
                            src={`${pdfUrl}#toolbar=0`}
                            className="w-full h-full border-none"
                            title="Bill PDF"
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-500">
                            Loading PDF...
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BillModal;
