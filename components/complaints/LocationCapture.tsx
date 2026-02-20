'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useGeolocation } from '@/lib/hooks/useGeolocation';
import { reverseGeocode, GeocodedAddress } from '@/lib/geo/reverseGeocode';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { MapPin, RefreshCw } from 'lucide-react';

const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(() => import('react-leaflet').then((mod) => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then((mod) => mod.Marker), { ssr: false });

interface LocationCaptureProps {
  onLocationSelect: (location: { lat: number; lng: number }, address: GeocodedAddress) => void;
  selectedLocation: { lat: number; lng: number } | null;
}

export function LocationCapture({ onLocationSelect, selectedLocation }: LocationCaptureProps) {
  const { location, error, loading, refresh } = useGeolocation();
  const [address, setAddress] = useState<GeocodedAddress | null>(null);
  const [loadingAddress, setLoadingAddress] = useState(false);

  useEffect(() => {
    const fetchAddress = async () => {
      const loc = selectedLocation || location;
      if (loc) {
        setLoadingAddress(true);
        const geocoded = await reverseGeocode(loc.lat, loc.lng);
        setAddress(geocoded);
        setLoadingAddress(false);
        onLocationSelect(loc, geocoded);
      }
    };

    fetchAddress();
  }, [location, selectedLocation]);

  if (loading) {
    return (
      <div className="text-center py-8">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm text-slate-600">Getting your location...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-slate-700 mb-1">Location Access Denied</h3>
        <p className="text-sm text-slate-500 mb-4">
          We need your location to submit a complaint
        </p>
        <button
          onClick={refresh}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-lg transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    );
  }

  const currentLocation = selectedLocation || location;

  if (!currentLocation) return null;

  return (
    <div>
      {/* Mini Map */}
      <div className="h-64 rounded-xl overflow-hidden border border-slate-200 mb-4">
        <MapContainer
          center={[currentLocation.lat, currentLocation.lng]}
          zoom={15}
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[currentLocation.lat, currentLocation.lng]} />
        </MapContainer>
      </div>

      {/* Address Display */}
      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-brand-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-700 mb-1">Location</p>
            {loadingAddress ? (
              <p className="text-xs text-slate-500">Loading address...</p>
            ) : address ? (
              <>
                <p className="text-sm text-slate-900">{address.area}</p>
                <p className="text-xs text-slate-500 mt-1">{address.address}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-500">
                {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
