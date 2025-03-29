// app/[slug]/loading.tsx

export default function Loading() {
    return (
        <div className="text-center">
            <div className="animate-pulse space-y-4">
                {/* Title placeholder */}
                <div className="h-10 bg-gray-200 rounded w-1/2 mx-auto"></div>

                {/* Description placeholder */}
                <div className="h-5 bg-gray-200 rounded w-3/4 mx-auto"></div>

                {/* Sections placeholder */}
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="space-y-2">
                        <div className="h-7 bg-gray-200 rounded w-1/3 mx-auto"></div>
                        <div className="h-20 bg-gray-200 rounded w-full"></div>
                    </div>
                ))}
            </div>
        </div>
    );
}