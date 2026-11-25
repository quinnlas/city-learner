import { useState } from "react"

export default function Map({ borders, streets, width, height }) {
    const initialTypesShown = {}
    
    // hide these by default as it gets cluttered (mostly sidewalks and parking lots)
    streets.types.forEach(t => initialTypesShown[t] = !['footway', 'service'].includes(t))

    const [typesShown, setTypesShown] = useState(initialTypesShown)
    const [selectedRoad, setSelectedRoad] = useState('')

    // fit borders into canvas
    // the size of a degree of latitude is constant, but
    // the size of a degree of longitude shrinks as you get closer to the poles (ie as a function of latitude)
    // we will just use the middle lat to calc the size of lon
    const kmPerDegLat = 110.574
    const avgLat = (borders.bounds.maxlat + borders.bounds.minlat) / 2
    const avgLatRad = (avgLat * 2 * Math.PI) / 360
    const kmPerDegLon = 111.32 * Math.cos(avgLatRad)
    const cityWidthKM =
        (borders.bounds.maxlon - borders.bounds.minlon) * kmPerDegLon
    const cityHeightKM =
        (borders.bounds.maxlat - borders.bounds.minlat) * kmPerDegLat

    // we need the city to fit into the canvas width wise and height wise, without getting distorted
    const pxPerKM = Math.min(width / cityWidthKM, height / cityHeightKM)
    const pxPerDegLat = pxPerKM * kmPerDegLat
    const pxPerDegLon = pxPerKM * kmPerDegLon

    // calculate width offset to center the map in the canvas (this will be 0 if the sizing is width-restricted)
    const cityPxWidth = cityWidthKM * pxPerKM
    const widthOffsetPx = (width - cityPxWidth) / 2

    function convertLat(lat) {
        return (borders.bounds.maxlat - lat) * pxPerDegLat
    }
    function convertLon(lon) {
        return (lon - borders.bounds.minlon) * pxPerDegLon + widthOffsetPx
    }
    function convertCoord(coord) {
        return [convertLon(coord.lon), convertLat(coord.lat)]
    }

    function drawBorder() {
        const polylines = []

        for (let way of borders.members) {
            if (way.type !== "way") continue
            if (!way.geometry) continue
            // a way is basically a set of line segments
            // which we can easily draw as a set of polyline points

            const pixels = way.geometry.map(convertCoord)
            polylines.push(<polyline key={way.ref} strokeWidth="2" fill="none" stroke="black" points={pixels.map(p => `${p[0]},${p[1]}`).join(' ')} />)
        }

        return polylines
    }

    function drawStreets() {
        const groups = []

        // draw named roads
        for (let road of streets.roads) {
            // determine if this street should be drawn
            if (!road.types.some(t => typesShown[t])) continue

            groups.push(<g key={"name:" + road.name} onMouseOver={() => setSelectedRoad(road.name)}>
                {road.ways.map(way => {
                    const points = way.geometry.map(convertCoord).map(p => `${p[0]},${p[1]}`).join(' ')
                    const color = road.name === selectedRoad ? 'green': 'black'
                    return <polyline key={way.id} strokeWidth="1" fill="none" stroke={color} points={points}/>
                })}
            </g>)
        }

        // draw unnamed ways
        groups.push(<g key="unnamed">
            {streets.unnamedWays
                .filter(way => typesShown[way.tags.highway])
                .map(way => {
                    const points = way.geometry.map(convertCoord).map(p => `${p[0]},${p[1]}`).join(' ')
                    return <polyline key={way.id} strokeWidth="1" fill="none" stroke="black" points={points}/>
            })}
        </g>)

        return groups
    }

    return (
        <div style={{ textAlign: "-webkit-center" }}>
            <div style={{ marginTop: "10px" }}>{selectedRoad || "Mouse over a road to see its name."}</div>
            <div style={{ display: 'flex' }}>
                <div
                    style={{
                        textAlign: "left",
                        height: "fit-content",
                        width: "fit-content",
                        border: "1px solid",
                        padding: "5px",
                    }}
                >
                    {streets.types.sort().map(t => (<div key={t}>
                        <input
                            type="checkbox"
                            checked={typesShown[t]}
                            onChange={(e) => setTypesShown({...typesShown, [t]: e.target.checked})}
                            style={{ marginLeft: 0 }}
                        />
                        <label>{t}</label>
                    </div>))}
                </div>
                <svg style={{ marginTop: "10px", width, height }}>
                    {drawBorder()}
                    {drawStreets()}
                </svg>
            </div>
        </div>
    )
}
