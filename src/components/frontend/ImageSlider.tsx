'use client';

import {Swiper, SwiperSlide} from 'swiper/react';
import {Autoplay, Navigation, Pagination} from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import '@/styles/frontend/slider.css';
import Image from "next/image";

import {ImageSliderProps} from '@/lib/types/sections'

export default function ImageSlider({
                                        slides = [],
                                        autoplay = true,
                                        autoplaySpeed = 5000,
                                        showNavigation = true,
                                        showPagination = true
                                    }: ImageSliderProps) {
    return (
        <div>
            <div className="slider-container">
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