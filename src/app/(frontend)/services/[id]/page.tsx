// app/services/[id]/page.tsx
import { notFound } from 'next/navigation';
import Image from 'next/image';
import {RichTextRenderer} from "@/components/frontend";

interface Service {
    id: number;
    title: string;
    imageUrl: string;
    imageAltText: string;
    longDescription: string;
}

async function getService(id: string) {
    const res = await fetch(`http://localhost:3000/api/services/${id}`, {
        next: { revalidate: 3600 } // Optional: Cache for 1 hour
    });

    if (!res.ok) return null;
    return res.json();
}
interface ServiceDetailPageParams {
    params: Promise<{ id: string }>;
}
export default async function ServiceDetailPage({ params }: ServiceDetailPageParams) {
    const { id } = await params || null;
    const service = await getService(id);

    if (!service) {
        return notFound();
    }

    return (
        <div className="max-w-7xl mx-auto">

            {/* Full-width Image */}
            <div className="relative w-full h-96 md:h-[500px] lg:h-[600px] mb-12 rounded-xl overflow-hidden shadow-lg">
                <Image
                    src={service.imageUrl}
                    alt={service.imageAltText}
                    fill
                    className="object-cover"
                    priority
                />
            </div>

            {/* Content Section */}
            <div className="mx-auto">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                    {service.title}
                </h1>

                <div className="prose prose-lg max-w-none">
                   <RichTextRenderer content={service.longDescription} />
                </div>
            </div>
        </div>
    );
}