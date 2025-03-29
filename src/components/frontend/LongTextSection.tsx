'use client';

import {RichTextRenderer} from "@/components/frontend/index";

export default function LongTextSection({
                                              title = '',
                                              content = '',
                                              textAlignment = 'left',
                                              showReadMore = false
                                          }: SimpleTextSectionProps) {
    const alignment = 'text-' + textAlignment;
    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

            {title && <h2 className="slider-title">{title}</h2>}
            <div className="prose prose-lg max-w-none prose-headings:text-gray-800 prose-a:text-blue-600 hover:prose-a:text-blue-800 prose-img:rounded-lg">
                <RichTextRenderer content={content}></RichTextRenderer>
            </div>
        </div>
    );
}