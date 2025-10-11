"use client";

import { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Cross,
  Shield,
  Flame as FireStation,
  AlertTriangle,
} from "lucide-react";
import { getAllReports } from "@/lib/reports";

interface POI {
  id: number | string;
  type: string;
  name: string;
  lat: number;
  lng: number;
  distance: string;
  time?: string;
  severity?: string;
}

export function MapView() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [userLocation] = useState({ lat: -24.7193, lng: -65.4061 }); // Salta, Argentina
  const [points, setPoints] = useState<POI[]>([]);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<any[]>([]);

  // --- helpers ---
  const categories = [
    { id: "all", label: "Todos", icon: MapPin, color: "slate" },
    { id: "hospital", label: "Hospitales", icon: Cross, color: "red" },
    { id: "fire", label: "Bomberos", icon: FireStation, color: "orange" },
    { id: "police", label: "Policía", icon: Shield, color: "blue" },
    { id: "incidents", label: "Incidentes", icon: AlertTriangle, color: "amber" },
  ];

  const getPointColor = (type: string) => {
    switch (type) {
      case "hospital":
        return "red";
      case "fire":
        return "orange";
      case "police":
        return "blue";
      case "incidents":
        return "amber";
      default:
        return "slate";
    }
  };

  const getPointIcon = (type: string) => {
    switch (type) {
      case "hospital":
        return Cross;
      case "fire":
        return FireStation;
      case "police":
        return Shield;
      case "incidents":
        return AlertTriangle;
      default:
        return MapPin;
    }
  };

  const filteredPoints =
    selectedCategory === "all"
      ? points
      : points.filter((p) => p.type === selectedCategory);

  // --- inicializar mapa ---
  useEffect(() => {
    if (typeof window === "undefined") return;

    const initMap = async () => {
      const L = (await import("leaflet")).default;

      if (mapContainerRef.current && !mapRef.current) {
        mapRef.current = L.map(mapContainerRef.current, {
          center: [userLocation.lat, userLocation.lng],
          zoom: 13,
          zoomControl: true,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(mapRef.current);

        const userIcon = L.divIcon({
          html: `<div style="width: 40px; height: 40px; background: linear-gradient(135deg, #3b82f6, #06b6d4); border: 4px solid white; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
          </div>`,
          className: "",
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });

        L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
          .addTo(mapRef.current)
          .bindPopup("<strong>📍 Tu ubicación</strong>");
      }
    };

    initMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // --- actualizar marcadores cuando cambia filteredPoints ---
  useEffect(() => {
    if (!mapRef.current || typeof window === "undefined") return;

    const updateMarkers = async () => {
      const L = (await import("leaflet")).default;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      filteredPoints.forEach((point) => {
        let color = "#64748b";
        let icon = "📍";
        if (point.type === "hospital") {
          color = "#ef4444";
          icon = "🏥";
        } else if (point.type === "fire") {
          color = "#f97316";
          icon = "🚒";
        } else if (point.type === "police") {
          color = "#3b82f6";
          icon = "👮";
        } else if (point.type === "incidents") {
          color = "#f59e0b";
          icon = "⚠️";
        }

        const markerIcon = L.divIcon({
          html: `<div style="width:36px;height:36px;background:${color};border:3px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;">${icon}</div>`,
          className: "",
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });

        const marker = L.marker([point.lat, point.lng], { icon: markerIcon })
          .addTo(mapRef.current)
          .bindPopup(`
            <div style="min-width:200px;">
              <strong style="font-size:14px;">${point.name}</strong><br/>
              <span style="font-size:12px;color:#64748b;">📍 ${point.distance}</span>
              ${point.time ? `<br/><span style="font-size:12px;color:#f59e0b;">⚠️ ${point.time}</span>` : ""}
            </div>
          `);

        markersRef.current.push(marker);
      });
    };

    updateMarkers();
  }, [filteredPoints]);

  // --- obtener POIs desde OpenStreetMap ---
  useEffect(() => {
    const fetchPOIs = async () => {
      setLoading(true);
      try {
        const radius = 10000;
        const { lat, lng } = userLocation;

        const query = `
          [out:json][timeout:25];
          (
            node["amenity"="hospital"](around:${radius},${lat},${lng});
            way["amenity"="hospital"](around:${radius},${lat},${lng});
            node["amenity"="fire_station"](around:${radius},${lat},${lng});
            way["amenity"="fire_station"](around:${radius},${lat},${lng});
            node["amenity"="police"](around:${radius},${lat},${lng});
            way["amenity"="police"](around:${radius},${lat},${lng});
          );
          out center;
        `;

        const response = await fetch("https://overpass-api.de/api/interpreter", {
          method: "POST",
          body: query,
        });

        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

        const data = await response.json();

        const pois: POI[] = data.elements.map((el: any, i: number) => {
          const elLat = el.lat || el.center?.lat;
          const elLng = el.lon || el.center?.lon;
          const dist = calculateDistance(lat, lng, elLat, elLng);

          let type = "other";
          if (el.tags.amenity === "hospital") type = "hospital";
          else if (el.tags.amenity === "fire_station") type = "fire";
          else if (el.tags.amenity === "police") type = "police";

          return {
            id: el.id || i,
            type,
            name:
              el.tags.name ||
              (type === "hospital"
                ? "Hospital sin nombre"
                : type === "fire"
                ? "Cuartel sin nombre"
                : "Comisaría sin nombre"),
            lat: elLat,
            lng: elLng,
            distance: `${dist.toFixed(1)} km`,
          };
        });

        const reports = getAllReports();
        const activeIncidents: POI[] = reports.slice(0, 5).map((r) => ({
          id: `incident-${r.id}`,
          type: "incidents",
          name:
            r.incidentType === "fire"
              ? "Incendio Reportado"
              : "Inundación Reportada",
          lat: r.location?.lat || userLocation.lat,
          lng: r.location?.lng || userLocation.lng,
          distance:
            calculateDistance(
              userLocation.lat,
              userLocation.lng,
              r.location?.lat || userLocation.lat,
              r.location?.lng || userLocation.lng
            ).toFixed(1) + " km",
          severity: r.severity || "medium",
          time: "Reportado recientemente",
        }));

        setPoints([...pois, ...activeIncidents]);
      } catch {
        setPoints(getFallbackData());
      } finally {
        setLoading(false);
      }
    };

    fetchPOIs();
  }, [userLocation]);

  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const getFallbackData = (): POI[] => [
    { id: 1, type: "hospital", name: "Hospital San Bernardo", lat: -24.785, lng: -65.4103, distance: "7.3 km" },
    { id: 2, type: "fire", name: "Bomberos Central", lat: -24.788, lng: -65.412, distance: "7.5 km" },
    { id: 3, type: "police", name: "Comisaría 1ra", lat: -24.7923, lng: -65.4089, distance: "8.2 km" },
  ];

  // --- render ---
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">
          Mapa de Recursos
        </h2>
        <p className="text-slate-600">
          {loading
            ? "Cargando datos de OpenStreetMap..."
            : `${filteredPoints.length} servicios encontrados`}
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap ${
                selectedCategory === cat.id
                  ? `bg-${cat.color}-500 text-white`
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-200">
        <div ref={mapContainerRef} className="w-full h-[500px] bg-slate-100" />
      </div>

      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      />
    </div>
  );
}
