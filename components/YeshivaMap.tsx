"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { site } from "@/data/site";
import { useI18n } from "@/lib/i18n/I18nProvider";

const pin = L.divIcon({
  className: "",
  html: `<div style="width:34px;height:34px;transform:translate(-50%,-100%);filter:drop-shadow(0 4px 10px rgba(0,0,0,.6))">
    <svg viewBox="0 0 24 24" width="34" height="34"><path fill="#d4af37" stroke="#050a16" stroke-width="1.2" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Z"/><circle cx="12" cy="9" r="2.6" fill="#050a16"/></svg></div>`,
  iconSize: [0, 0],
});

export default function YeshivaMap() {
  const { L: tr } = useI18n();
  const { lat, lng } = site.contact.coordinates;
  return (
    <MapContainer center={[lat, lng]} zoom={15} scrollWheelZoom={false} className="h-full min-h-80 w-full">
      {/* Dark map tiles by CARTO, data © OpenStreetMap contributors */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      <Marker position={[lat, lng]} icon={pin}>
        <Popup>{tr(site.name)}</Popup>
      </Marker>
    </MapContainer>
  );
}
