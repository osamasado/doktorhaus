'use client';

import { useState } from 'react';
import '@/styles/frontend/services.css';
import { ServicesSection } from '@/lib/types/sections'; // Changed from ServicesSectionProps to ServicesSection
import Link from 'next/link';
import Image from 'next/image';
import fallbackImage from '../../../public/default/services/fallback.jpg';

export default function ServicesSectionComponent({
                                                     id,
                                                     title = '',
                                                     services = [],
                                                     className = ''
                                                 }: ServicesSection) {
    const [currentPage, setCurrentPage] = useState(1);
    const servicesPerPage = 9; // 3x3 grid
    const totalPages = Math.ceil(services.length / servicesPerPage);
    const currentServices = services.slice(
        (currentPage - 1) * servicesPerPage,
        currentPage * servicesPerPage
    );

    return (
        <section id={id} className={`services-section bg-gray-50 ${className}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {title && <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">{title}</h2>}

                {/* Services Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                    {currentServices.map((service) => (
                        <div
                            key={service.id}
                            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 h-full flex flex-col"
                        >
                            {/* Image Container with Fixed Aspect Ratio */}
                            <div className="relative pt-[56.25%] overflow-hidden">
                                <Image
                                    src={service.imageUrl || fallbackImage}
                                    alt={service.imageAltText || service.title}
                                    className="absolute top-0 left-0 w-full h-full object-cover"
                                    loading="lazy"
                                    width={500}
                                    height={300}
                                />
                            </div>

                            <div className="p-6 flex-grow flex flex-col">
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">{service.title}</h3>
                                <p className="text-gray-600 mb-4 flex-grow">{service.shortDescription}</p>
                                <Link
                                    href={`/services/${service.id}`}
                                    className="text-blue-600 hover:text-blue-800 font-medium inline-flex items-center"
                                    aria-label={`Learn more about ${service.title}`}
                                >
                                    Mehr Info
                                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center space-x-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 rounded-md border border-gray-300 disabled:opacity-50"
                            aria-label="Previous page"
                        >
                            Previous
                        </button>

                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                                pageNum = i + 1;
                            } else if (currentPage <= 3) {
                                pageNum = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                                pageNum = totalPages - 4 + i;
                            } else {
                                pageNum = currentPage - 2 + i;
                            }

                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setCurrentPage(pageNum)}
                                    className={`px-4 py-2 rounded-md ${currentPage === pageNum ? 'bg-blue-600 text-white' : 'border border-gray-300'}`}
                                    aria-label={`Go to page ${pageNum}`}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}

                        {totalPages > 5 && currentPage < totalPages - 2 && (
                            <span className="px-2">...</span>
                        )}

                        {totalPages > 5 && currentPage < totalPages - 2 && (
                            <button
                                onClick={() => setCurrentPage(totalPages)}
                                className="px-4 py-2 rounded-md border border-gray-300"
                                aria-label={`Go to last page ${totalPages}`}
                            >
                                {totalPages}
                            </button>
                        )}

                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 rounded-md border border-gray-300 disabled:opacity-50"
                            aria-label="Next page"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}