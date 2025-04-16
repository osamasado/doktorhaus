import React from 'react';
import { DocumentTextIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import {ProductDocumentRendererProps} from '@/lib/types/sections'


const ProductDocumentRenderer = ({ documents }: ProductDocumentRendererProps) => {
    if (!documents?.length) return null;

    return (
        <section className="mt-12 border-t border-gray-200 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Projekt Unterlagen</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                {documents.map((doc) => {
                    // Use the title if available, otherwise generate from filename
                    const title = doc.url.split('/').pop()?.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ") || "Document";

                    return (
                        <div
                            key={doc.id}
                            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-full ${
                                    doc.type === 'PDF' ? 'bg-red-50 text-red-600' :
                                        doc.type === 'Word' ? 'bg-blue-50 text-blue-600' :
                                            doc.type === 'Excel' ? 'bg-green-50 text-green-600' :
                                                'bg-gray-50 text-gray-600'
                                }`}>
                                    <DocumentTextIcon className="h-6 w-6" />
                                </div>

                                <div className="flex-1">
                                    <h3 className="font-medium text-gray-900 line-clamp-2 capitalize">
                                        {title}
                                    </h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {doc.type} • {doc.size}
                                    </p>

                                    <a
                                        href={doc.url}
                                        download
                                        className="mt-3 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                                    >
                                        <ArrowDownTrayIcon className="h-4 w-4 mr-1.5" />
                                        Download
                                    </a>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default ProductDocumentRenderer;