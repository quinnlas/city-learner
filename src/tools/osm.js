// queries city-learner-backend

import Axios from "axios"

const osm = Axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL
})

export function getCityBorders(relID) {
  return osm("borders?relID=" + relID)
}

function processOSMRoads(osmRoads) {
  // see OSM.md for schema notes
  const types = []
  const roadInfo = {}
  const unnamedWays = []

  osmRoads.forEach(way => {
    const type = way.tags.highway
    if (!types.includes(type)) types.push(type)

    const name = way.tags.name

    if (!name) {
      unnamedWays.push(way)
      return
    }

    if (!roadInfo[name]) {
      roadInfo[name] = {
        name,
        "types": [],
        "ways": []
      }
    }

    if (!roadInfo[name].types.includes(type)) roadInfo[name].types.push(type)
    roadInfo[name].ways.push(way)
  })

  return {
    types,
    roads: Object.values(roadInfo),
    unnamedWays
  }
}

export async function getRoadsInBBox(bbox) {
  const res = await osm.get('roads/bbox', {
    params: {
      minlat: bbox[0],
      maxlat: bbox[1],
      minlon: bbox[2],
      maxlon: bbox[3]
    }
  })
  
  return processOSMRoads(res.data.elements)
}

export async function getRoadsInArea(osmID) {
  const res = await osm.get('roads/area', {
    params: {
      // add 3600000000 to get the area id: https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL#By_area_.28area.29
      areaID: osmID + 3600000000
    }
  })
  
  return processOSMRoads(res.data.elements)
}