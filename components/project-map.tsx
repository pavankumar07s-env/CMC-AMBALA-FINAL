"use client"

import { useEffect, useState, useCallback } from "react"
import { GoogleMap, LoadScript, Marker, Circle, Polyline } from "@react-google-maps/api"
import { Loader2 } from "lucide-react"

interface Location {
  lat: number
  lng: number
}

interface RoadSegment {
  id: number
  name: string
  geometry: string
  status: string
}

interface ProjectMapProps {
  location?: Location
  radius?: number // in meters
  projectId?: string
}

const mapContainerStyle = {
  width: "100%",
  height: "300px",
  borderRadius: "0.5rem",
}

const mapOptions = {
  styles: [
    {
      featureType: "road",
      elementType: "geometry",
      stylers: [{ color: "#f5f5f5" }],
    },
    {
      featureType: "road.arterial",
      elementType: "geometry",
      stylers: [{ color: "#dadada" }],
    },
    {
      featureType: "road.highway",
      elementType: "geometry",
      stylers: [{ color: "#dadada" }],
    },
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }],
    }
  ],
  zoomControl: true,
  mapTypeControl: false,
  scaleControl: true,
  streetViewControl: true,
  rotateControl: false,
  fullscreenControl: true,
  clickableIcons: false
}

export function ProjectMap({ location, radius = 500, projectId }: ProjectMapProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [roadSegments, setRoadSegments] = useState<RoadSegment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  // Center will be updated once roads are loaded
  const defaultCenter = {
    lat: 20.5937, // India center coordinates
    lng: 78.9629,
  }
  
  const [mapCenter, setMapCenter] = useState(defaultCenter)
  const center = mapCenter

  const handleLoad = useCallback((map: google.maps.Map) => {
    setIsLoaded(true)
    setMap(map)
    map.setZoom(15)
  }, [])

  const handleUnmount = useCallback(() => {
    setMap(null)
  }, [])

  useEffect(() => {
    if (projectId) {
      setLoading(true)
      fetch(`/api/projects/${projectId}/roads`)
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch road data')
          return res.json()
        })
        .then(data => {
          console.log('Road data received:', data);
          const roads = data.roads || [];
          setRoadSegments(roads);
          
          if (roads.length > 0) {
            try {
              const firstRoad = roads[0];
              console.log('First road geometry:', firstRoad.geometry);
              
              // Handle both JSON and LINESTRING formats
              let coords;
              if (firstRoad.geometry.startsWith('LINESTRING')) {
                coords = firstRoad.geometry
                  .slice(11, -1)
                  .split(",")[0]
                  .split(" ")
                  .map(Number);
              } else {
                // Assume JSON array format
                const points = JSON.parse(firstRoad.geometry);
                coords = [points[0].lng || points[0][0], points[0].lat || points[0][1]];
              }
              
              if (coords && coords.length >= 2) {
                const newCenter = { lat: coords[1], lng: coords[0] };
                setMapCenter(newCenter);
                map?.setCenter(newCenter);
                map?.setZoom(15);
              }
            } catch (parseError) {
              console.error('Failed to parse road geometry:', parseError);
            }
          }
        })
        .catch(err => {
          console.error("Failed to load road segments:", err)
          setError(err.message)
        })
        .finally(() => setLoading(false))
    }
  }, [projectId, map])

  if (loading && !roadSegments.length) {
    return (
      <div className="flex h-[300px] items-center justify-center bg-muted rounded-lg">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-[300px] items-center justify-center bg-muted rounded-lg">
        <p className="text-sm text-red-500">{error}</p>
      </div>
    )
  }

  return (
    <LoadScript 
      googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}
      onLoad={() => setIsLoaded(true)}
    >
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={center}
        zoom={15}
        onLoad={handleLoad}
        onUnmount={handleUnmount}
        options={mapOptions}
      >
        {location && (
          <>
            <Marker
              position={center}
              icon={{
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: "#3b82f6",
                fillOpacity: 1,
                strokeWeight: 1,
                strokeColor: "#ffffff",
                scale: 10,
              }}
            />
            <Circle
              center={center}
              radius={radius}
              options={{
                fillColor: "#3b82f6",
                fillOpacity: 0.1,
                strokeColor: "#3b82f6",
                strokeOpacity: 0.5,
                strokeWeight: 2,
              }}
            />
          </>
        )}

        {/* Render road segments */}
        {roadSegments.map((segment) => {
          try {
            let coords;
            if (segment.geometry.startsWith('LINESTRING')) {
              coords = segment.geometry
                .slice(11, -1)
                .split(",")
                .map(p => {
                  const [lng, lat] = p.trim().split(" ").map(Number)
                  return { lat, lng }
                });
            } else {
              // Handle JSON array format
              const points = JSON.parse(segment.geometry);
              coords = points.map((p: any) => ({
                lat: p.lat || p[1],
                lng: p.lng || p[0]
              }));
            }

            return (
              <Polyline
                key={segment.id}
                path={coords}
                options={{
                  strokeColor: segment.status === "active" ? "#ef4444" : "#3b82f6",
                  strokeOpacity: 0.9,
                  strokeWeight: 6,
                  geodesic: true,
                  clickable: true,
                  zIndex: 2,
                  icons: [{
                    icon: {
                      path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                      scale: 3,
                      strokeColor: segment.status === "active" ? "#ef4444" : "#3b82f6"
                    },
                    offset: "50%",
                    repeat: "100px"
                  }]
                }}
              />
            )
          } catch (error) {
            console.error("Failed to parse road geometry:", error)
            return null
          }
        })}
      </GoogleMap>
    </LoadScript>
  )
}
