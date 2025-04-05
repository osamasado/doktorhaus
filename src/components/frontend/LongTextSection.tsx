'use client';

import {RichTextRenderer} from "@/components/frontend/index";
import {LongTextSectionProps} from "@/lib/types/sections";

export default function LongTextSection({
                                            title = '',
                                            content = '',
                                            textAlignment = 'left',
                                        }: LongTextSectionProps) {
    const alignment = 'text-' + textAlignment;
    return (
        <section className="log-text-section bg-gray-50">
            <div className="log-text-container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

                <h2 className={`text-3xl font-bold text-gray-800 mb-8 ${alignment}`}>{title}</h2>
                <div
                    className="prose prose-lg max-w-none prose-headings:text-gray-800 prose-a:text-blue-600 hover:prose-a:text-blue-800 prose-img:rounded-lg">
                    <RichTextRenderer content={content}></RichTextRenderer>
                </div>
            </div>
        </section>
    );
}