import type { StyleSpecification } from "maplibre-gl";

export const historicTerrain: StyleSpecification = {
  version: 8,
  name: "historic-terrain",
  sources: {
    terrainSource: {
      type: "raster-dem",
      url: "https://pmtiles.ecds.io/dem1928.json",
      tileSize: 256,
      minzoom: 11,
      maxzoom: 15,
      bounds: [-84.528809, 33.623768, -84.210205, 33.94336],
      encoding: "terrarium",
    },
    hillshadeSource: {
      type: "raster-dem",
      url: "https://tiles.mapterhorn.com/tilejson.json",
      tileSize: 256,
      maxzoom: 16,
    },
  },
  layers: [
    {
      id: "background",
      type: "background",
      minzoom: 0,
      maxzoom: 20,
      // filter: ["all"],
      layout: {
        visibility: "visible",
      },
      paint: {
        "background-color": [
          "interpolate",
          ["linear"],
          ["zoom"],
          11,
          "hsl(0, 0%, 53%)",
          12,
          "hsl(0, 0%, 93%)",
        ],
      },
    },
    {
      id: "hillshade",
      type: "hillshade",
      source: "terrainSource",
      layout: {
        visibility: "visible",
      },
      paint: {
        "hillshade-shadow-color": "#473B24",
      },
    },
  ],
  terrain: {
    source: "terrainSource",
    exaggeration: 2,
  },
};
