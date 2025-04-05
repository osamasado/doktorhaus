'use client';

import {Swiper, SwiperSlide} from 'swiper/react';
import {Autoplay, Navigation, Pagination} from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import '@/styles/frontend/slider.css';
import Link from 'next/link';

export default function SimpleTextSection({
                                              title = '',
                                              content = '',
                                              textAlignment = 'left'
                                          }: SimpleTextSectionProps) {
    const alignment = 'text-' + textAlignment;
    return (
        <section className="simple-text-section bg-gray-50">
            <div className="simple-text-container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

                <h2 className={`text-3xl font-bold text-gray-800 mb-8 ${alignment}`}>{title}</h2>
                <div
                    className="prose prose-lg max-w-none prose-headings:text-gray-800 prose-a:text-blue-600 hover:prose-a:text-blue-800 prose-img:rounded-lg">
                    <p className={alignment}>{content}</p>
                </div>
            </div>
        </section>
    );
}