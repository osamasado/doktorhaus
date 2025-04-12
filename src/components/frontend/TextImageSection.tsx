'use client';

import { RichTextRenderer } from "@/components/frontend/index";
import { TextImageSectionProps } from "@/lib/types/sections";
import Image from 'next/image';

export default function TextImageSection({
                                             title = '',
                                             content = '',
                                             textAlignment = 'left',
                                             imageUrl = '',
                                             altText = '',
                                             reverse = false
                                         }: TextImageSectionProps) {
    const alignment = `text-${textAlignment}`;

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {title && (
                <h2 className={`text-3xl font-bold text-gray-800 mb-8 ${alignment}`}>
                    {title}
                </h2>
            )}

            <div className={`flex flex-col gap-8 md:gap-12 ${reverse ? 'md:flex-row-reverse' : 'md:flex-row'}`}>
                {/* Text Content Column */}
                <div className={`md:w-1/2 ${alignment}`}>
                    <div className="prose prose-lg max-w-none
                          prose-headings:text-gray-800
                          prose-a:text-blue-600 hover:prose-a:text-blue-800
                          prose-img:rounded-lg">
                        <RichTextRenderer content={content} />
                    </div>
                </div>

                {/* Image Column */}
                <div className="md:w-1/2">
                    {imageUrl && (
                        <Image
                            src={imageUrl}
                            alt={altText}
                            className="w-full h-auto rounded-lg shadow-lg object-cover"
                            loading="lazy"
                            width={500}
                            height={300}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}