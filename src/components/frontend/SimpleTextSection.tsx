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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

            {title && <h2 className="slider-title">{title}</h2>}
            <div className="prose prose-lg max-w-none prose-headings:text-gray-800 prose-a:text-blue-600 hover:prose-a:text-blue-800 prose-img:rounded-lg">
                <p className={alignment}>{content}</p>
            </div>
        </div>
    );
}