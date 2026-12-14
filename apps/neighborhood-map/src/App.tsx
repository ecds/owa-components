import "maplibre-gl/dist/maplibre-gl.css";

import { useEffect, useRef, useState } from "react";

import { MapTooltip } from "@owa-components/ui";
import { baseMap, query } from "@owa-components/utils";

import type { FilterSpecification, MapGeoJSONFeature } from "maplibre-gl";
import type { Map, MapLayerMouseEvent } from "maplibre-gl";

const source = "atl-neighborhoods";
const sourceLayer = "atl_neighborhoods";
const linkedLayer = `linked-${source}-fill`;
const neighborhoodLayer = `${source}-fill`;
const outlineLayer = `${source}-outline`;

interface Neighborhood {
  uuid: string;
  link: string;
  name?: string;
}

function App() {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [hoveredNeighborhood, setHoveredNeighborhood] = useState<string>();
  const [linkedNeighborhoods, setLinkedNeighborhoods] = useState<
    Neighborhood[]
  >([]);
  const mapRef = useRef<Map>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeNeighborhoodRef = useRef<MapGeoJSONFeature | undefined>(
    undefined,
  );
  const hoveredNeighborhoodRef = useRef<string>("none");

  useEffect(() => {
    const fetchNeighborhoods = async () => {
      const body = {
        query: { term: { has_wp: true } },
        size: 250,
        from: 0,
      };
      const results = await query({ index: "owa_places", body });
      setLinkedNeighborhoods(results as Neighborhood[]);
    };
    fetchNeighborhoods();
  }, []);

  // Initialize map once the container is ready
  useEffect(() => {
    if (!containerRef.current) return;

    const map = baseMap({ container: containerRef.current });
    map.once("styledata", () => {
      mapRef.current = map;
      setMapLoaded(true);
    });

    return () => {
      map.remove();
      setMapLoaded(false);
    };
  }, []);

  // Wire up interaction handlers once the map and neighborhoods are both ready
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || linkedNeighborhoods.length === 0)
      return;

    const map = mapRef.current;

    const unHighlight = () => {
      if (!activeNeighborhoodRef.current) return;
      map.setFeatureState(
        { source, sourceLayer, id: activeNeighborhoodRef.current.id },
        { highlight: false },
      );
    };

    const mousemoveNeighborhood = ({ features }: MapLayerMouseEvent) => {
      if (!features) return;
      map.getCanvas().style.cursor = "pointer";
      const neighborhood = features[0]?.properties?.name as string | undefined;
      if (neighborhood === hoveredNeighborhoodRef.current) return;
      unHighlight();
      const feature = features[0];
      map.setFeatureState(
        { source, sourceLayer, id: feature.id },
        { highlight: true },
      );
      activeNeighborhoodRef.current = feature;
      setHoveredNeighborhood(neighborhood);
      hoveredNeighborhoodRef.current = neighborhood ?? "none";
    };

    const mousemoveLink = ({ features }: MapLayerMouseEvent) => {
      unHighlight();
      map.getCanvas().style.cursor = "pointer";
      if (!features) return;
      const feature = features[0];
      map.setFeatureState(
        { source, sourceLayer, id: feature.id },
        { highlight: true },
      );
      activeNeighborhoodRef.current = feature;
    };

    const mouseleave = () => {
      map.getCanvas().style.cursor = "";
      unHighlight();
      activeNeighborhoodRef.current = undefined;
      setHoveredNeighborhood(undefined);
      hoveredNeighborhoodRef.current = "none";
    };

    const onClick = ({ features }: MapLayerMouseEvent) => {
      if (!features) return;
      const uuid = features[0]?.properties?.uuid as string | undefined;
      const match = linkedNeighborhoods.find(
        (n) => n.uuid.toUpperCase() === uuid,
      );
      if (match?.link) window.location.href = match.link;
    };

    // Apply filter and show layers
    const uuids = linkedNeighborhoods.map((n) => n.uuid.toUpperCase());
    const filter: FilterSpecification = [
      "in",
      ["get", "uuid"],
      ["literal", uuids],
    ];
    map.setFilter(linkedLayer, filter);
    map.setLayoutProperty(linkedLayer, "visibility", "visible");
    map.setLayoutProperty(outlineLayer, "visibility", "visible");

    map.on("mousemove", linkedLayer, mousemoveLink);
    map.on("mousemove", neighborhoodLayer, mousemoveNeighborhood);
    console.log("🚀 ~ App ~ neighborhoodLayer:", map);
    map.on("mouseleave", linkedLayer, mouseleave);
    map.on("mouseleave", neighborhoodLayer, mouseleave);
    map.on("click", linkedLayer, onClick);

    return () => {
      map.off("mousemove", linkedLayer, mousemoveLink);
      map.off("mousemove", neighborhoodLayer, mousemoveNeighborhood);
      map.off("mouseleave", linkedLayer, mouseleave);
      map.off("mouseleave", neighborhoodLayer, mouseleave);
      map.off("click", linkedLayer, onClick);
    };
  }, [mapLoaded, linkedNeighborhoods]);

  return (
    <div ref={containerRef} style={{ width: "100%", height: "100%" }}>
      {mapRef.current && mapLoaded && (
        <MapTooltip show={Boolean(hoveredNeighborhood)} map={mapRef.current}>
          <span style={{ color: "black" }}>{hoveredNeighborhood}</span>
        </MapTooltip>
      )}
    </div>
  );
}

export default App;
