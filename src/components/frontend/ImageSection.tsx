'use client';

import '@/styles/frontend/services.css';
import {ImageSectionProps} from "@/lib/types/sections";
import Image from "next/image";

export default function ImageSection({
                                           title = '',
                                           imageUrl = '',
                                           altText = '',
                                       }: ImageSectionProps) {
    return (
        <section className="Image-section">
            <h2 className="services-title">{title}</h2>
            <div className="image-container">
                <Image
                    src={imageUrl}
                    alt={altText}
                    className="image-section-image"
                    loading="lazy"
                    width={500}
                    height={300}
                />
            </div>
        </section>
    );
}