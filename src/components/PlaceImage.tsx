import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';

interface PlaceImageProps {
    placeName: string;
    type: string;
    isApiLoaded: boolean;
}

const PlaceImage: React.FC<PlaceImageProps> = ({ placeName, type, isApiLoaded }) => {
    const [photoUrl, setPhotoUrl] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchImage = async () => {
            if (!placeName) {
                setPhotoUrl(`https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80`);
                setIsLoading(false);
                return;
            }

            try {
                // Stage 1: Google Places (Gold Standard)
                if (isApiLoaded && window.google && window.google.maps) {
                    const service = new google.maps.places.PlacesService(document.createElement('div'));
                    const request = {
                        query: placeName,
                        fields: ['photos', 'place_id'],
                    };

                    service.findPlaceFromQuery(request, (results, status) => {
                        if (status === google.maps.places.PlacesServiceStatus.OK && results && results[0].photos) {
                            const url = results[0].photos[0].getUrl({ maxWidth: 1200, maxHeight: 800 });
                            setPhotoUrl(url);
                            setIsLoading(false);
                            return;
                        }
                        // Fallback to Stage 2 if Google fails
                        useFallback();
                    });
                } else {
                    useFallback();
                }
            } catch (error) {
                useFallback();
            }
        };

        const useFallback = () => {
            // Stage 2: Descriptive Tag Search (LoremFlickr is better for specific landmarks than current Unsplash Source)
            // Use comma-separated tags from AI or clean the placeName
            const tags = placeName.includes(',')
                ? placeName.split(',').map(t => t.trim()).join(',')
                : placeName.replace(/[^a-zA-Z0-9 ]/g, '').split(' ').join(',');

            // Append type to ensure travel feel
            const finalTags = `${tags},travel`.toLowerCase();

            // Use card-specific seed to ensure variety across cards for the same city
            const seed = encodeURIComponent(placeName).length + Math.floor(Math.random() * 50);

            setPhotoUrl(`https://loremflickr.com/800/600/${finalTags}/all?lock=${seed}`);
            setIsLoading(false);
        };

        fetchImage();
    }, [placeName, type, isApiLoaded]);

    return (
        <div className="w-full md:w-64 h-56 md:h-auto shrink-0 rounded-2xl overflow-hidden relative group shadow-lg bg-card border border-primary/5">
            <div className={`absolute inset-0 bg-secondary/80 flex items-center justify-center z-10 transition-opacity duration-500 ${isLoading ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <img
                src={photoUrl}
                alt={placeName}
                className={`w-full h-full object-cover transition-all duration-1000 ease-out group-hover:scale-110 ${isLoading ? 'scale-125 blur-lg' : 'scale-100 blur-0'}`}
                onLoad={() => setIsLoading(false)}
                onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (!target.src.includes('images.unsplash.com')) {
                        target.src = "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80";
                    }
                }}
            />
            <div className="absolute top-2 left-2">
                <Badge variant="secondary" className="backdrop-blur-md bg-white/30 text-white border-white/20 shadow-sm uppercase text-[10px] tracking-wider">
                    {type}
                </Badge>
            </div>
        </div>
    );
};

export default PlaceImage;
