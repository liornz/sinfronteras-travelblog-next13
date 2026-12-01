// TS 6 no longer auto-loads every @types package: pull in the global `google` namespace explicitly.
/// <reference types="google.maps" />
'use client';
import { useEffect, useRef } from 'react';
import styles from './map.module.scss';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';

interface Props {
  location:
    | {
        lat: number;
        lng: number;
      }
    | undefined;
  width: number | string;
  height: number | string;
  minWidth?: number | string;
  minHeight?: number | string;
  zoom: number;
  google_api: string;
}

// Map ID from Google Cloud (Map Management, "sinfronteras-map", raster). Not secret;
// AdvancedMarkerElement requires a map with a Map ID.
const MAP_ID = 'b0de74bbbae1b2d33e43a71f';

const Map: React.FC<Props> = (props) => {
  const { location, width, height, zoom, minWidth, minHeight, google_api } = props;
  const ref = useRef<HTMLDivElement>(null);
  // Primitives as deps: the location object is new on every render, which used to rebuild the map.
  const lat = location?.lat;
  const lng = location?.lng;

  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    let cancelled = false;
    setOptions({ key: google_api, v: 'weekly' });

    Promise.all([importLibrary('maps'), importLibrary('marker')])
      .then(([{ Map }, { AdvancedMarkerElement }]) => {
        if (cancelled || !ref.current) return;
        const position = { lat, lng };
        const map = new Map(ref.current, { center: position, zoom, mapId: MAP_ID });
        new AdvancedMarkerElement({ map, position });
      })
      .catch((error) => {
        console.error('Google Maps API error:', error);
      });

    return () => {
      cancelled = true;
    };
  }, [google_api, lat, lng, zoom]);

  return (
    <div
      style={{
        width: width,
        height: height,
        minWidth: minWidth,
        minHeight: minHeight,
      }}
      className={styles.map_area}
      id="map"
      ref={ref}
    >
      Google Maps cannot be displayed - we apologize for the inconvinience!
    </div>
  );
};

export default Map;
