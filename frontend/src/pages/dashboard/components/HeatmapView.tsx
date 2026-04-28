import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { db } from "../../../lib/firebase";
import { useAuth } from "../../../contexts/AuthContext";
import type { DashboardIssue } from "./DashboardPanel";

// Fix for default Leaflet marker icon not showing in React
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom Icons based on Urgency
const createUrgencyIcon = (urgencyScore: number) => {
  const color = urgencyScore > 7 ? '#ef4444' : '#3b82f6';
  
  const markerHtmlStyles = `
    background-color: ${color};
    width: 2rem;
    height: 2rem;
    display: block;
    left: -1rem;
    top: -1rem;
    position: relative;
    border-radius: 2rem 2rem 0;
    transform: rotate(45deg);
    border: 2px solid #FFFFFF;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  `;

  return L.divIcon({
    className: "custom-pin",
    iconAnchor: [0, 24],
    popupAnchor: [0, -36],
    html: `<span style="${markerHtmlStyles}" />`
  });
};

const DEFAULT_CENTER: [number, number] = [19.0760, 72.8777]; // Mumbai

interface HeatmapViewProps {
  onIssueClick: (issue: DashboardIssue) => void;
}

interface MapIssue extends DashboardIssue {
  location?: { lat: number; lng: number };
}

interface LocatedMapIssue extends DashboardIssue {
  location: { lat: number; lng: number };
}

function hasLocation(issue: MapIssue): issue is LocatedMapIssue {
  return typeof issue.location?.lat === "number" && typeof issue.location?.lng === "number";
}

// A component to auto-center the map when the first issue loads
function AutoCenterMap({ issues }: { issues: LocatedMapIssue[] }) {
  const map = useMap();
  useEffect(() => {
    if (issues.length > 0) {
      map.setView([issues[0].location.lat, issues[0].location.lng], 12);
    }
  }, [issues, map]);
  return null;
}

export function HeatmapView({ onIssueClick }: HeatmapViewProps) {
  const { orgId } = useAuth();
  const [issues, setIssues] = useState<MapIssue[]>([]);

  useEffect(() => {
    if (!orgId) return;

    const q = query(
      collection(db, "issues"),
      where("org_id", "==", orgId),
      where("status", "!=", "resolved")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      } as MapIssue));
      setIssues(data);
    });

    return () => unsubscribe();
  }, [orgId]);

  const locatedIssues = issues.filter(hasLocation);

  return (
    <div className="h-full w-full rounded-xl overflow-hidden shadow-inner border border-border">
      <MapContainer 
        center={DEFAULT_CENTER} 
        zoom={12} 
        style={{ height: "100%", width: "100%" }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        <AutoCenterMap issues={locatedIssues} />

        {/* 
          Using react-leaflet-cluster for marker clustering.
          True heatmaps in Leaflet require leaflet.heat, but clustering provides
          the same visual aggregation needed for the dashboard MVP.
        */}
        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={50}
        >
          {locatedIssues.map((issue) => (
            <Marker
              key={issue.id}
              position={[issue.location.lat, issue.location.lng]}
              icon={createUrgencyIcon(issue.urgency_score || 1)}
              eventHandlers={{
                click: () => onIssueClick(issue),
              }}
            />
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}
