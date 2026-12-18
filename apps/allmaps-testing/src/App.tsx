import "maplibre-gl/dist/maplibre-gl.css";

import { WarpedMapLayer } from "@allmaps/maplibre";
import maplibregl, { LngLatBounds } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

import { historicTerrain } from "@owa-components/utils";

import type { Map } from "maplibre-gl";

const ATL_1928_SHEETS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
  23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41,
  42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60,
  61, 63, 64, 65, 66, 69, 70, 71, 72, 73, 74, 76, 77, 78, 79, 80, 81, 84, 85,
  86, 87, 88,
];

const ATL_1878_SHEETS = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
];

const BOUNDS_1878: [[number, number], [number, number]] = [
  [-84.41747, 33.72954],
  [-84.36193, 33.77989],
];

const BOUNDS_1928: [[number, number], [number, number]] = [
  [-84.65912515826957, 33.64553108350293],
  [-84.1389908647183, 33.92589381814089],
];

const App = () => {
  const mapRef = useRef<maplibregl.Map>(null);
  const [map, setMap] = useState<Map | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [year, setYear] = useState<1878 | 1928>(1878);

  useEffect(() => {
    if (!containerRef.current) return;

    const _map = new maplibregl.Map({
      bounds: new LngLatBounds(BOUNDS_1878),
      container: containerRef.current,
      style: historicTerrain,
    });

    _map.once("styledata", () => {
      mapRef.current = _map;
      setMap(_map);

      setMapLoaded(true);
    });

    return () => {
      _map.remove();
    };
  }, []);

  useEffect(() => {
    if (!map || !mapLoaded) return;

    if (map.getLayer("my-unique-id")) map.removeLayer("my-unique-id");

    const warpedMapLayer = new WarpedMapLayer({ layerId: "my-unique-id" });
    map.addLayer(warpedMapLayer);
    console.log("🚀 ~ App ~ warpedMapLayer:", warpedMapLayer);

    switch (year) {
      case 1878:
        map.fitBounds(BOUNDS_1878);
        for (const sheet of ATL_1878_SHEETS) {
          warpedMapLayer.addGeoreferenceAnnotationByUrl(
            `${import.meta.env.BASE_URL}1878_plate${sheet}.json`,
          );
        }
        break;
      case 1928:
        map.fitBounds(BOUNDS_1928);
        for (const sheet of ATL_1928_SHEETS) {
          warpedMapLayer.addGeoreferenceAnnotationByUrl(
            `${import.meta.env.BASE_URL}Atlanta_1928_Sheet${sheet}.json`,
          );
        }
        break;

      default:
        break;
    }

    return () => {
      if (map.getLayer("my-unique-id")) map.removeLayer("my-unique-id");
    };
  }, [map, mapLoaded, year]);

  return (
    <>
      <div ref={containerRef} className="h-full w-full">
        <div className="absolute z-10 flex flex-col top-6 left-6 space-y-6">
          <button
            className={`text-2xl ${year === 1878 ? "opacity-70" : "opacity-50"} hover:opacity-100`}
            onClick={() => setYear(1878)}
          >
            1878
          </button>
          <button
            className={`text-2xl ${year === 1928 ? "opacity-70" : "opacity-50"} hover:opacity-100`}
            onClick={() => setYear(1928)}
          >
            1928
          </button>
        </div>
      </div>
    </>
  );
};

export default App;
