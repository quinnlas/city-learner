import { memo } from "react"

const MapRoad = memo(function MapRoad({
  name,
  ways,
  isSelected,
  setSelectedRoad,
  convertCoord,
}) {
  return (
    <g onMouseOver={() => name ? setSelectedRoad(name) : ""}>
      {ways.map((way) => {
        const points = way.geometry
          .map(convertCoord)
          .map((p) => `${p[0]},${p[1]}`)
          .join(" ")
        const color = isSelected ? "green" : "black"
        return (
          <polyline
            key={way.id}
            strokeWidth="1"
            fill="none"
            stroke={color}
            points={points}
          />
        )
      })}
    </g>
  )
}, (oldProps, newProps) => oldProps.isSelected === newProps.isSelected)

export default MapRoad
