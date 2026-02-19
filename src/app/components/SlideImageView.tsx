import { useState, useEffect } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/app/components/ui/carousel';
import { Card, CardContent } from '@/app/components/ui/card';

interface SlideImage {
  id: string;
  src: string;
  title: string;
  description?: string;
}

interface SlideImageViewProps {
  images: SlideImage[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export function SlideImageView({
  images,
  autoPlay = false,
  autoPlayInterval = 8000, // slower by default
}: SlideImageViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

  useEffect(() => {
    const imagesToPreload = [
      images[currentIndex]?.src,
      images[(currentIndex + 1) % images.length]?.src,
    ].filter(Boolean);

    imagesToPreload.forEach(src => {
      if (!loadedImages.has(src)) {
        const img = new Image();
        img.onload = () => {
          setLoadedImages(prev => new Set(prev).add(src));
        };
        img.src = src;
      }
    });
  }, [currentIndex, images, loadedImages]);

  useEffect(() => {
    if (!autoPlay) return;

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % images.length);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, images.length]);

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4">
      <Carousel
        opts={{
          align: 'start',
          loop: true,
          duration: 35, // slower slide animation
        }}
        className="w-full"
      >
        <CarouselContent className="h-96">
          {images.map(image => (
            <CarouselItem
              key={image.id}
              className="flex items-center justify-center"
            >
              <Card className="w-full h-full border-0">
                <CardContent className="flex items-center justify-center p-0 h-full">
                  <div className="relative w-full h-full group overflow-hidden rounded-lg">
                    {!loadedImages.has(image.src) && (
                      <div className="absolute inset-0 bg-gray-200 animate-pulse" />
                    )}

                    <img
                      src={image.src}
                      alt={image.title}
                      className="absolute w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                      style={{
                        opacity: loadedImages.has(image.src) ? 1 : 0,
                        transition: 'opacity 0.6s ease-out',
                      }}
                    />

                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />

                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                      <h3 className="text-white font-semibold text-lg">
                        {image.title}
                      </h3>
                      {image.description && (
                        <p className="text-gray-200 text-sm mt-1">
                          {image.description}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious className="left-2" />
        <CarouselNext className="right-2" />
      </Carousel>

      {/* Thumbnails */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {images.map((image, index) => (
          <button
            key={image.id}
            onClick={() => setCurrentIndex(index)}
            className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
              currentIndex === index
                ? 'border-blue-500 ring-2 ring-blue-300'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            {!loadedImages.has(image.src) && (
              <div className="absolute inset-0 bg-gray-200 animate-pulse" />
            )}

            <img
              src={image.src}
              alt={image.title}
              className="w-full h-full object-cover"
              loading="lazy"
              decoding="async"
              style={{
                opacity: loadedImages.has(image.src) ? 1 : 0,
                transition: 'opacity 0.4s ease-out',
              }}
            />
          </button>
        ))}
      </div>

      <div className="flex justify-center">
        <span className="text-sm text-gray-600">
          {currentIndex + 1} / {images.length}
        </span>
      </div>
    </div>
  );
}
