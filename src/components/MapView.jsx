import { useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const HCM = [106.7009, 10.7769]; // [longitude, latitude]

function MapView({ onLocationChange, initialLocation = null }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const initialLocationRef = useRef(initialLocation);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    initialLocationRef.current = initialLocation;
  }, [initialLocation]);

  useEffect(() => {
    if (!token || !containerRef.current) return undefined;

    const initLoc = initialLocationRef.current;
    const startCenter =
      initLoc &&
      Number.isFinite(initLoc.lng) &&
      Number.isFinite(initLoc.lat)
        ? [initLoc.lng, initLoc.lat]
        : HCM;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: startCenter,
      zoom: 11,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(startCenter)
      .addTo(map);
    markerRef.current = marker;

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: "Tìm địa điểm...",
    });
    map.addControl(geocoder, "top-left");

    function handleGeocoderResult(event) {
      const center = event?.result?.center;
      if (!Array.isArray(center) || center.length < 2) return;
      const [lng, lat] = center;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }
    geocoder.on("result", handleGeocoderResult);

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }
    map.on("click", selectPoint);

    return () => {
      geocoder.off("result", handleGeocoderResult);
      map.off("click", selectPoint);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token]);

  if (!token) {
    return (
      <div className="map-missing-token">
        <p role="alert">Chưa cấu hình VITE_MAPBOX_TOKEN.</p>
        <p className="map-missing-hint">
          Tạo file <code>.env.local</code> với{" "}
          <code>VITE_MAPBOX_TOKEN=pk.DAN_TOKEN_PUBLIC_CUA_BAN</code> (hoặc thêm
          secret trên GitHub Actions) để hiển thị bản đồ Mapbox tương tác.
        </p>
        <div className="map-fallback-actions">
          <button
            type="button"
            className="panel-action-btn"
            onClick={() =>
              callbackRef.current?.({ lng: HCM[0], lat: HCM[1] })
            }
          >
            Chọn nhanh trung tâm TP.HCM ({HCM[1].toFixed(4)}, {HCM[0].toFixed(4)})
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="map-container"
      aria-label="Bản đồ chọn vị trí"
    />
  );
}

export default MapView;
