
import React, { useState, useCallback, useMemo } from 'react';
import { InvoiceItem } from './types';
import { extractInvoiceData } from './services/geminiService';
import InvoiceUploader from './components/InvoiceUploader';
import InvoiceTable from './components/InvoiceTable';
import ExportButtons from './components/ExportButtons';
import { LogoIcon, SparklesIcon } from './components/icons';

const App: React.FC = () => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileSelect = (file: File | null) => {
        if (file) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setInvoiceItems([]);
            setError(null);
        }
    };

    const processInvoice = useCallback(async () => {
        if (!imageFile) {
            setError("Please select an image file first.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setInvoiceItems([]);

        try {
            const items = await extractInvoiceData(imageFile);
            setInvoiceItems(items);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An unknown error occurred during processing.");
        } finally {
            setIsLoading(false);
        }
    }, [imageFile]);
    
    const handleUpdateItem = (index: number, updatedItem: InvoiceItem) => {
        setInvoiceItems(prevItems => {
            const newItems = [...prevItems];
            newItems[index] = updatedItem;
            return newItems;
        });
    };

    const handleReset = () => {
        setImageFile(null);
        setPreviewUrl(null);
        setInvoiceItems([]);
        setError(null);
        setIsLoading(false);
    };

    const hasData = useMemo(() => invoiceItems.length > 0, [invoiceItems]);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-300">
            <header className="bg-white dark:bg-gray-800 shadow-md">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <LogoIcon className="h-10 w-10 text-red-600"/>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">
                            Invoice OCR Extractor
                        </h1>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-7xl mx-auto space-y-8">
                    {!hasData && !isLoading && (
                         <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                            <InvoiceUploader onFileSelect={handleFileSelect} previewUrl={previewUrl} />
                            {imageFile && (
                                <div className="mt-6 text-center">
                                    <button
                                        onClick={processInvoice}
                                        disabled={isLoading}
                                        className="inline-flex items-center justify-center px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-md transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                                    >
                                        <SparklesIcon className="w-5 h-5 mr-2" />
                                        Process Invoice
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                    
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center bg-white dark:bg-gray-800 p-12 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-red-600"></div>
                            <p className="mt-6 text-lg font-semibold text-gray-700 dark:text-gray-300">
                                Analyzing invoice with Gemini...
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Please wait, this may take a moment.</p>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-100 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-lg" role="alert">
                            <p className="font-bold">Error</p>
                            <p>{error}</p>
                        </div>
                    )}

                    {hasData && (
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Extracted Data</h2>
                                <div className="flex items-center gap-4">
                                    <ExportButtons data={invoiceItems} fileName="invoice_data" />
                                    <button
                                        onClick={handleReset}
                                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold rounded-lg transition-colors"
                                    >
                                        Start Over
                                    </button>
                                </div>
                            </div>
                            <InvoiceTable items={invoiceItems} onUpdateItem={handleUpdateItem} />
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default App;
