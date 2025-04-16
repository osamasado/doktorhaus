'use client';

import { RichTextRenderer } from "@/components/frontend/index";
import { LongTextSection } from "@/lib/types/sections"; // Changed from LongTextSectionProps to LongTextSection

export default function LongTextSectionComponent({
                                                     id,
                                                     title = '',
                                                     content = '',
                                                     textAlignment = 'left',
                                                     className = '',
                                                     showReadMore = false
                                                 }: LongTextSection) {
    const alignment = 'text-' + textAlignment;

    return (
        <section id={id} className={`long-text-section bg-gray-50 ${className}`}>
            <div className="long-text-container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className={`text-3xl font-bold text-gray-800 mb-8 ${alignment}`}>
                    {title}
                </h2>
                <div className="prose prose-lg max-w-none prose-headings:text-gray-800 prose-a:text-blue-600 hover:prose-a:text-blue-800 prose-img:rounded-lg">
                    <RichTextRenderer content={content} />
                    {showReadMore && (
                        <button className="mt-4 text-blue-600 hover:text-blue-800">
                            Read more
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}