import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet';
import L from 'leaflet';

// Mock heatmap data for Visakhapatnam wards
const heatData = [
  { coord: [17.6868, 83.2185], density: 80, name: 'Gajuwaka' },
  { coord: [17.7294, 83.3083], density: 45, name: 'MVP Colony' },
  { coord: [17.8188, 83.3444], density: 60, name: 'Madhurawada' },
  { coord: [17.7042, 83.2978], density: 95, name: 'One Town' },
  { coord: [17.7423, 83.3197], density: 30, name: 'Seethammadhara' },
  { coord: [17.6253, 83.1754], density: 85, name: 'Kurmannapalem' },
];

const HeatMap = () => {
  const defaultCenter = [17.72, 83.27];

  const getRadius = (density) => {
    return Math.max(10, density / 3);
  };

  const getColor = (density) => {
    if (density > 80) return '#ef4444'; // Red
    if (density > 50) return '#f59e0b'; // Orange
    return '#14b8a6'; // Green
  };

  return (
    <div className="w-full h-full rounded-xl overflow-hidden relative z-0">
      <MapContainer center={defaultCenter} zoom={11} scrollWheelZoom={true} style={{ height: '100%', width: '100%', zIndex: 0 }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="map-tiles"
        />
        
        {heatData.map((data, index) => (
          <CircleMarker
            key={index}
            center={data.coord}
            radius={getRadius(data.density)}
            pathOptions={{
              fillColor: getColor(data.density),
              fillOpacity: 0.6,
              color: getColor(data.density),
              weight: 1,
            }}
          >
            <Tooltip>
              <div className="font-sans">
                <p className="font-bold text-gray-900">{data.name}</p>
                <p className="text-gray-600 text-sm">Density: {data.density}%</p>
              </div>
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur p-3 rounded-xl shadow-lg border border-gray-100 z-[400]">
        <p className="text-xs font-bold text-gray-700 mb-2">Migrant Density</p>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500 opacity-60"></div><span className="text-xs text-gray-600">High (&gt;80%)</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-orange-500 opacity-60"></div><span className="text-xs text-gray-600">Medium (50-80%)</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-teal-500 opacity-60"></div><span className="text-xs text-gray-600">Low (&lt;50%)</span></div>
        </div>
      </div>
    </div>
  );
};

export default HeatMap;
