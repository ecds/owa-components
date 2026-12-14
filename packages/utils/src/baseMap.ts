import { LngLat, LngLatBounds, Map } from "maplibre-gl";
import { positron } from "../mapStyles/positron";
import type { MapOptions } from "maplibre-gl";

export const baseMap = (mapOptions: MapOptions) => {
  const options = {
    style: positron,
    center: new LngLat(-84.38979, 33.75432),
    zoom: 9.0,
    maxBounds: new LngLatBounds(
      [-85.277622641602, 33.48557949902768],
      [-83.50195735839887, 34.02222075658818],
    ),
    ...mapOptions,
  };
  return new Map(options);
};
