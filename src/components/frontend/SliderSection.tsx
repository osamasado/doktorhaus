'use client';

import {Swiper, SwiperSlide} from 'swiper/react';
import {Autoplay, Navigation, Pagination} from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import '@/styles/frontend/slider.css';
import Link from 'next/link';
import Image from 'next/image';

export default function SliderSection({
                                          title = '',
                                          slides = [],
                                          autoplay = true,
                                          autoplaySpeed = 5000,
                                          showNavigation = true,
                                          showPagination = true
                                      }: SliderSectionProps) {
    return (
        <div>
            <div className="slider-container">
                {title && <h2 className="slider-title hidden">{title}</h2>}

                <Swiper
                    modules={[
                        ...(autoplay ? [Autoplay] : []),
                        ...(showNavigation ? [Navigation] : []),
                        ...(showPagination ? [Pagination] : [])
                    ]}
                    spaceBetween={20}
                    slidesPerView={1}
                    loop={true}
                    autoplay={autoplay ? {
                        delay: autoplaySpeed,
                        disableOnInteraction: false,
                    } : false}
                    pagination={showPagination ? { // Only enable pagination if showPagination is true
                        clickable: true,
                        el: '.custom-pagination',
                        renderBullet: (index, className) => {
                            return `<span class="${className}"></span>`;
                        },
                    } : false}
                    navigation={!!showNavigation}
                >
                    {slides.map((slide) => (
                        <SwiperSlide key={slide.id}>
                            <div className="swiper-slide">
                                <Image
                                    src={slide.image}
                                    alt={slide.title}
                                    className="slide-image"
                                    loading="lazy"
                                    width={500}
                                    height={300}
                                />
                                <div className="slide-caption">
                                    <h3 className="slide-title">{slide.title}</h3>
                                    <p className="slide-description">{slide.description}</p>
                                    <Link
                                        aria-label={`Read more about ${slide.title}`}
                                        href={`/products/${slide.id}`} // Or your detail page route
                                        className="read-more-link"
                                        onClick={(e) => e.stopPropagation()} // Prevent event bubbling to swiper
                                    >
                                        Mehr Info
                                    </Link>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
            {/* Conditionally render pagination container */}
            {showPagination && (
                <div className="pagination-container">
                    <div className="custom-pagination"></div>
                </div>
            )}
        </div>
    );
}