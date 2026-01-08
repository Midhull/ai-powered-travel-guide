import React, { useMemo, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Polyline, InfoWindow } from '@react-google-maps/api';
import { ItineraryDay } from '@/types/itinerary';
import { MapPin, ArrowRight, Loader2 } from 'lucide-react';

interface GoogleMapViewProps {
    days: ItineraryDay[];
    center: { lat: number; lng: number };
    focusedLocation?: { lat: number; lng: number } | null;
}

const mapContainerStyle = {
    width: '100%',
    height: '450px',
    borderRadius: '1.5rem',
};

const GoogleMapView: React.FC<GoogleMapViewProps> = ({ days, center, focusedLocation }) => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: apiKey || '',
        libraries: ['places']
    });

    const [map, setMap] = React.useState<google.maps.Map | null>(null);
    const [selectedMarker, setSelectedMarker] = React.useState<any>(null);

    const onLoad = useCallback((map: google.maps.Map) => {
        setMap(map);
    }, []);

    const onUnmount = useCallback(() => {
        setMap(null);
    }, []);

    // Effect to center map when focusedLocation changes
    React.useEffect(() => {
        if (map && focusedLocation) {
            map.panTo(focusedLocation);
            map.setZoom(15);
        }
    }, [map, focusedLocation]);

    const allCards = useMemo(() => days.flatMap(d => d.cards), [days]);

    const pathPositions = useMemo(() =>
        allCards
            .filter(c => c.location.lat && c.location.lng)
            .map(c => ({ lat: c.location.lat, lng: c.location.lng })),
        [allCards]
    );

    const mapOptions = useMemo(() => ({
        disableDefaultUI: false,
        zoomControl: true,
        styles: [
            {
                "featureType": "all",
                "elementType": "labels.text.fill",
                "stylers": [{ "color": "#ffffff" }]
            },
            {
                "featureType": "all",
                "elementType": "labels.text.stroke",
                "stylers": [{ "color": "#000000" }, { "lightness": 13 }]
            },
            {
                "featureType": "administrative",
                "elementType": "geometry.fill",
                "stylers": [{ "color": "#000000" }]
            },
            {
                "featureType": "administrative",
                "elementType": "geometry.stroke",
                "stylers": [{ "color": "#144b53" }, { "lightness": 14 }, { "weight": 1.4 }]
            },
            {
                "featureType": "landscape",
                "elementType": "all",
                "stylers": [{ "color": "#08304b" }]
            },
            {
                "featureType": "poi",
                "elementType": "geometry",
                "stylers": [{ "color": "#0c4152" }, { "lightness": 5 }]
            },
            {
                "featureType": "road.highway",
                "elementType": "geometry.fill",
                "stylers": [{ "color": "#000000" }]
            },
            {
                "featureType": "road.highway",
                "elementType": "geometry.stroke",
                "stylers": [{ "color": "#0b434f" }, { "lightness": 25 }]
            },
            {
                "featureType": "road.arterial",
                "elementType": "geometry.fill",
                "stylers": [{ "color": "#000000" }]
            },
            {
                "featureType": "road.arterial",
                "elementType": "geometry.stroke",
                "stylers": [{ "color": "#0b3d51" }, { "lightness": 16 }]
            },
            {
                "featureType": "road.local",
                "elementType": "geometry",
                "stylers": [{ "color": "#000000" }]
            },
            {
                "featureType": "transit",
                "elementType": "all",
                "stylers": [{ "color": "#146474" }]
            },
            {
                "featureType": "water",
                "elementType": "all",
                "stylers": [{ "color": "#021019" }]
            }
        ]
    }), []);

    if (loadError || !apiKey || apiKey === "YOUR_GOOGLE_MAPS_API_KEY_HERE") {
        return (
            <div className="h-[450px] w-full rounded-2xl bg-muted/30 flex flex-col items-center justify-center border-2 border-dashed border-primary/20 p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="text-primary w-8 h-8" />
                </div>
                <div>
                    <h4 className="font-bold text-lg">Map Initialization Failed</h4>
                    <p className="text-sm text-muted-foreground max-w-[250px] mx-auto">
                        We couldn't load Google Maps. Please check your API key, billing status, or network connection.
                    </p>
                </div>
                <a
                    href={`https://www.google.com/maps/search/?api=1&query=${center.lat},${center.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-primary font-bold hover:underline"
                >
                    View coordinates on Google Maps <ArrowRight className="w-4 h-4" />
                </a>
            </div>
        );
    }

    return isLoaded ? (
        <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 glow-primary">
            <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={focusedLocation || center}
                zoom={12}
                options={mapOptions}
                onLoad={onLoad}
                onUnmount={onUnmount}
            >
                {allCards.map((card) => (
                    <Marker
                        key={card.card_instance_id}
                        position={{ lat: card.location.lat, lng: card.location.lng }}
                        onClick={() => setSelectedMarker(card)}
                        animation={focusedLocation?.lat === card.location.lat ? google.maps.Animation.BOUNCE : undefined}
                    />
                ))}

                {selectedMarker && (
                    <InfoWindow
                        position={{ lat: selectedMarker.location.lat, lng: selectedMarker.location.lng }}
                        onCloseClick={() => setSelectedMarker(null)}
                    >
                        <div className="p-3 text-black min-w-[150px]">
                            <h4 className="font-bold text-sm mb-1">{selectedMarker.title}</h4>
                            <p className="text-[10px] text-gray-600 mb-2">{selectedMarker.location.name}</p>
                            <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedMarker.location.name)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary text-[10px] font-bold py-1 px-2 rounded bg-primary/10 inline-block"
                            >
                                Get Directions
                            </a>
                        </div>
                    </InfoWindow>
                )}

                {pathPositions.length > 1 && (
                    <Polyline
                        path={pathPositions}
                        options={{
                            strokeColor: "#ff9f1c",
                            strokeOpacity: 0.8,
                            strokeWeight: 4,
                            icons: [{
                                icon: { path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW },
                                offset: '100%',
                                repeat: '100px'
                            }]
                        }}
                    />
                )}
            </GoogleMap>
        </div>
    ) : (
        <div className="h-[450px] w-full rounded-2xl bg-card border border-white/10 animate-pulse flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Waking up Interactive Route...</span>
        </div>
    );
};

export default React.memo(GoogleMapView);
