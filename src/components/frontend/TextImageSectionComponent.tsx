'use client';

import Image from 'next/image';
import type { TextImageSection } from '@/lib/types/sections';

export default function TextImageSectionComponent({
                                                      id,
                                                      title = '',
                                                      content = '',
                                                      imageUrl,
                                                      altText,
                                                      reverse = false,
                                                      className = ''
                                                  }: TextImageSection) {
    return (
        <section id={id} className={`text-image-section py-12 ${className}`}>
            <div className={`flex flex-col lg:flex-row ${reverse ? 'lg:flex-row-reverse' : ''} items-center gap-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8`}>
                <div className="w-full lg:w-1/2">
                    <h2 className="text-3xl font-bold text-gray-800 mb-4">{title}</h2>
                    <p className="text-gray-700 leading-relaxed">{content}</p>
                </div>
                <div className="w-full lg:w-1/2">
                    <Image
                        src={imageUrl}
                        alt={altText}
                        width={600}
                        height={400}
                        className="rounded-lg shadow-md w-full object-cover"
                    />
                </div>
            </div>
        </section>
    );
}
