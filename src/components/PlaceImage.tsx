import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';

interface PlaceImageProps {
    placeName: string;
    imageUrl?: string;
    type: string;
    isApiLoaded: boolean;
}

const PlaceImage: React.FC<PlaceImageProps> = ({ placeName, imageUrl, type, isApiLoaded }) => {
    const [photoUrl, setPhotoUrl] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchImage = async () => {
            if (imageUrl) {
                setPhotoUrl(imageUrl);
                setIsLoading(false);
                return;
            }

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
            // Stage 2: Premium Travel Search (Unsplash)
            const cleanTags = placeName
                .replace(/[^a-zA-Z0-9 ]/g, '')
                .split(' ')
                .filter(t => t.length > 3)
                .slice(0, 3)
                .join(',');

            const finalTags = cleanTags ? `${cleanTags},${type}` : `${type},travel`;
            const fallbackUrl = `https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80`;
            
            // Use a dynamic search via Unsplash source for better variety
            const dynamicFallback = `https://source.unsplash.com/800x600/?${encodeURIComponent(finalTags.replace(/,/g, ' '))}`;
            
            // Note: source.unsplash.com is legacy, let's use a ultra-reliable placeholder + type matching
            const typeMap: Record<string, string> = {
                food: "1504674900247-0877df9cc836", // Food
                sightseeing: "1499856871958-5b9627545d1a", // Landmark/Sightseeing
                experience: "1527631746610-bca00a040d60", // Adventure/Experience
                travel: "1436491865332-7a61a109c05e", // Aviation/Travel
                nature: "1441974231531-c6227db76b6e", // Nature
                rest: "1540518614846-7eded433c457", // Relaxation
            };

            const photoId = typeMap[type] || typeMap.sightseeing;
            setPhotoUrl(`https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=800&q=80`);
            setIsLoading(false);
        };

        fetchImage();
    }, [placeName, type, isApiLoaded]);

    const getGenericFallback = (cardType: string) => {
        const fallbacks: Record<string, string> = {
            food: "https://images.unsplash.com/photo-1550966841-3ee20630fc2d?auto=format&fit=crop&w=800&q=80",
            sightseeing: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80",
            experience: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=800&q=80",
            travel: "https://images.unsplash.com/photo-1436491865332-7a61a109c05e?auto=format&fit=crop&w=800&q=80",
            nature: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
            rest: "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80",
        };
        return fallbacks[cardType] || fallbacks.sightseeing;
    };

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
                    const typeFallback = getGenericFallback(type);
                    
                    // Don't loop infinitely
                    if (target.src !== typeFallback) {
                        console.warn(`Image failed for ${placeName}, falling back to ${type}`);
                        target.src = typeFallback;
                        setIsLoading(false);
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
