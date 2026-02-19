import { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowLeft, Layers, Crosshair, Plus, Minus, Image } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SlideImageView } from './SlideImageView';

interface Location {
  id: string;
  name: string;
  country?: string;
  lat: number;
  lng: number;
  image: string;
  description: string;
  students?: Array<{
    name: string;
    program: string;
    year: string;
    bio?: string;
  }>;
  gallery?: Array<{ url: string; title: string; description?: string }>;
}

const locations: Location[] = [
  {
    id: 'nci',
    name: 'National College of Ireland',
    country: 'Dublin, Ireland',
    lat: 53.3498,
    lng: -6.2603,
    image: '/images/Harsh Kotikar.png',
    description: 'The National College of Ireland is a third-level education institution in Dublin, Ireland. Founded in 1951, NCI offers undergraduate and postgraduate programs in business, computing, psychology, and education.',
    students: [
      { name: 'Harsh Kokitkar', program: 'AIML', year: '2025', bio: 'Passionate about AI and Machine Learning, pursuing advanced studies in emerging technologies.' },
      { name: 'Himanshu Rajput', program: 'AIML', year: '2025', bio: 'Dedicated student focused on artificial intelligence applications and data science.' }
    ],
    gallery: [
      { url: '/images/Harsh Kotikar.png', title: 'Harsh Kokitkar', description: 'National College of Ireland (NCI) - 2025 AIML' },
      { url: '/images/Himanshu Rajput.png', title: 'Himanshu Rajput', description: 'National College of Ireland (NCI) - 2025 AIML' }
    ]
  },
  {
    id: 'ucd',
    name: 'University College Dublin',
    country: 'Dublin, Ireland',
    lat: 53.3068,
    lng: -6.2213,
    image: '/images/Soham Palnitkar.jpeg',
    description: 'University College Dublin is a public research university in Dublin, Ireland, and a member institution of the National University of Ireland. With over 30,000 students, UCD is Ireland\'s largest university.',
    students: [
      { name: 'Soham Palnitkar', program: 'AIML', year: '2025', bio: 'Innovative thinker exploring the frontiers of artificial intelligence and machine learning technologies.' }
    ],
    gallery: [
      { url: '/images/Soham Palnitkar.jpeg', title: 'Soham Palnitkar', description: 'University College Dublin - 2025 AIML' }
    ]
  },
  {
    id: 'ucc',
    name: 'University College Cork',
    country: 'Cork, Ireland',
    lat: 51.8939,
    lng: -8.4934,
    image: '/images/Khushi Dhargawe.png',
    description: 'University College Cork is a constituent university of the National University of Ireland. Founded in 1845, UCC is located in Cork city and is known for its research excellence and beautiful campus.',
    students: [
      { name: 'Khushi Dhargawe', program: 'AIML', year: '2025', bio: 'Enthusiastic learner passionate about machine learning applications and AI research initiatives.' }
    ],
    gallery: [
      { url: '/images/Khushi Dhargawe.png', title: 'Khushi Dhargawe', description: 'University College Cork (UCC) Ireland - 2025 AIML' }
    ]
  },
  {
    id: 'kjsomaiya',
    name: 'KJ Somaiya',
    country: 'Mumbai, India',
    lat: 19.0728,
    lng: 72.8997,
    image: '/images/Avantika Aher.png',
    description: 'K. J. Somaiya Institute of Management is one of India\'s premier business schools located in Mumbai. Part of the Somaiya Vidyavihar University, it offers world-class management education.',
    students: [
      { name: 'Avantika Aher', program: 'AIML', year: '2025', bio: 'Aspiring AI professional committed to developing intelligent systems and solving complex problems.' }
    ],
    gallery: [
      { url: '/images/Avantika Aher.png', title: 'Avantika Aher', description: 'K. J. Somaiya College of Engineering - 2025 AIML' }
    ]
  },
  {
    id: 'twente',
    name: 'University of Twente',
    country: 'Enschede, Netherlands',
    lat: 52.2393,
    lng: 6.8566,
    image: '/images/Adrian Gilbert T..png',
    description: 'The University of Twente is a public technical university in Enschede, Netherlands. Known for its high-tech focus and entrepreneurial culture, it\'s one of Europe\'s leading research universities.',
    students: [
      { name: 'Adrian Thereparambil', program: 'AIML', year: '2025', bio: 'Tech enthusiast focused on building intelligent solutions and advancing AI research in Europe.' }
    ],
    gallery: [
      { url: '/images/Adrian Gilbert T..png', title: 'Adrian Thereparambil', description: 'University of Twente, Netherlands - 2025 AIML' }
    ]
  },
  {
    id: 'asu',
    name: 'Arizona State University',
    country: 'Tempe, Arizona, USA',
    lat: 33.4242,
    lng: -111.9281,
    image: '/images/Nishant Hire.png',
    description: 'Arizona State University is a public research university in the Phoenix metropolitan area. As one of the largest public universities in the U.S., ASU is known for innovation and academic excellence.',
    students: [
      { name: 'Nishant Hire', program: 'AIML', year: '2025', bio: 'Driven computer scientist exploring machine learning and artificial intelligence applications in real-world scenarios.' }
    ],
    gallery: [
      { url: '/images/Nishant Hire.png', title: 'Nishant Hire', description: 'Arizona State University (ASU), US - 2025 AIML' }
    ]
  },
  {
    id: 'dhs',
    name: 'US Department of Homeland Security',
    country: 'Washington, D.C., USA',
    lat: 38.8977,
    lng: -77.0365,
    image: '/images/Gauri Gandhi.png',
    description: 'The U.S. Department of Homeland Security is the federal executive department responsible for public security in the United States. Established in 2002, DHS protects the nation from threats and coordinates national security efforts.',
    students: [
      { name: 'Gauri Gandhi', program: 'AIML', year: '2025', bio: 'Security-focused AI researcher passionate about developing intelligent systems for national security and cybersecurity.' }
    ],
    gallery: [
      { url: '/images/Gauri Gandhi.png', title: 'Gauri Gandhi', description: 'US Department of Homeland Security - 2025 AIML' }
    ]
  }
];

export function MapView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(locations[0]);
  const [showImageSlider, setShowImageSlider] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Initialize map
    const map = L.map(mapContainerRef.current, {
      center: [30, 0],
      zoom: 2,
      zoomControl: false
    });

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Custom isometric pin icon
    const isometricPinSvg = `
      <svg width="40" height="50" viewBox="0 0 40 50" xmlns="http://www.w3.org/2000/svg">
        <!-- Isometric pin shape -->
        <!-- Left face (darker) -->
        <polygon points="20,5 10,15 10,35 20,45" fill="#2563eb" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Right face (lighter) -->
        <polygon points="20,5 30,15 30,35 20,45" fill="#3b82f6" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Top face -->
        <polygon points="10,15 20,5 30,15 20,25" fill="#60a5fa" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Highlight on left -->
        <polygon points="12,18 18,12 18,20 14,24" fill="#93c5fd" opacity="0.6"/>
        
        <!-- Dot center -->
        <circle cx="20" cy="20" r="3" fill="white" opacity="0.9"/>
      </svg>
    `;

    // Glowing selected pin icon
    const glowingPinSvg = `
      <svg width="40" height="50" viewBox="0 0 40 50" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <!-- Glow effect -->
        <circle cx="20" cy="25" r="22" fill="#60a5fa" opacity="0.3" filter="url(#glow)"/>
        
        <!-- Isometric pin shape -->
        <!-- Left face (darker) -->
        <polygon points="20,5 10,15 10,35 20,45" fill="#2563eb" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Right face (lighter) -->
        <polygon points="20,5 30,15 30,35 20,45" fill="#3b82f6" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Top face -->
        <polygon points="10,15 20,5 30,15 20,25" fill="#60a5fa" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Highlight on left -->
        <polygon points="12,18 18,12 18,20 14,24" fill="#93c5fd" opacity="0.6"/>
        
        <!-- Dot center -->
        <circle cx="20" cy="20" r="3" fill="white" opacity="0.9"/>
      </svg>
    `;
    
    const customIcon = L.icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(isometricPinSvg)}`,
      iconSize: [40, 50],
      iconAnchor: [20, 50],
      popupAnchor: [0, -50],
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      shadowSize: [50, 50],
      shadowAnchor: [14, 50]
    });

    const glowingIcon = L.icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(glowingPinSvg)}`,
      iconSize: [40, 50],
      iconAnchor: [20, 50],
      popupAnchor: [0, -50],
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      shadowSize: [50, 50],
      shadowAnchor: [14, 50]
    });

    // Add markers
    locations.forEach((location) => {
      const isSelected = selectedLocation && selectedLocation.id === location.id;
      const marker = L.marker([location.lat, location.lng], { icon: isSelected ? glowingIcon : customIcon })
        .addTo(map)
        .on('click', () => {
          setSelectedLocation(location);
          map.flyTo([location.lat, location.lng], 6, { duration: 1 });
        });
      
      markersRef.current.push(marker);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = [];
    };
  }, []);

  // Update marker icons when selected location changes
  useEffect(() => {
    if (!mapRef.current || markersRef.current.length === 0) return;

    // Create glowing icon SVG
    const glowingPinSvg = `
      <svg width="40" height="50" viewBox="0 0 40 50" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <!-- Glow effect -->
        <circle cx="20" cy="25" r="22" fill="#60a5fa" opacity="0.3" filter="url(#glow)"/>
        
        <!-- Isometric pin shape -->
        <!-- Left face (darker) -->
        <polygon points="20,5 10,15 10,35 20,45" fill="#2563eb" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Right face (lighter) -->
        <polygon points="20,5 30,15 30,35 20,45" fill="#3b82f6" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Top face -->
        <polygon points="10,15 20,5 30,15 20,25" fill="#60a5fa" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Highlight on left -->
        <polygon points="12,18 18,12 18,20 14,24" fill="#93c5fd" opacity="0.6"/>
        
        <!-- Dot center -->
        <circle cx="20" cy="20" r="3" fill="white" opacity="0.9"/>
      </svg>
    `;

    // Normal pin SVG
    const isometricPinSvg = `
      <svg width="40" height="50" viewBox="0 0 40 50" xmlns="http://www.w3.org/2000/svg">
        <!-- Isometric pin shape -->
        <!-- Left face (darker) -->
        <polygon points="20,5 10,15 10,35 20,45" fill="#2563eb" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Right face (lighter) -->
        <polygon points="20,5 30,15 30,35 20,45" fill="#3b82f6" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Top face -->
        <polygon points="10,15 20,5 30,15 20,25" fill="#60a5fa" stroke="#1e40af" stroke-width="0.5"/>
        
        <!-- Highlight on left -->
        <polygon points="12,18 18,12 18,20 14,24" fill="#93c5fd" opacity="0.6"/>
        
        <!-- Dot center -->
        <circle cx="20" cy="20" r="3" fill="white" opacity="0.9"/>
      </svg>
    `;

    const glowingIcon = L.icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(glowingPinSvg)}`,
      iconSize: [40, 50],
      iconAnchor: [20, 50],
      popupAnchor: [0, -50],
      shadowSize: [50, 50],
      shadowAnchor: [14, 50]
    });

    const normalIcon = L.icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(isometricPinSvg)}`,
      iconSize: [40, 50],
      iconAnchor: [20, 50],
      popupAnchor: [0, -50],
      shadowSize: [50, 50],
      shadowAnchor: [14, 50]
    });

    // Update each marker's icon based on selection
    locations.forEach((location, idx) => {
      if (markersRef.current[idx]) {
        const isSelected = selectedLocation && selectedLocation.id === location.id;
        markersRef.current[idx].setIcon(isSelected ? glowingIcon : normalIcon);
      }
    });
  }, [selectedLocation]);

  const handleZoomIn = () => {
    if (mapRef.current) {
      mapRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapRef.current) {
      mapRef.current.zoomOut();
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Leaflet Map */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Search Bar */}
      <div className="absolute top-5 left-5 z-[1000]">
        <div className="bg-slate-800 rounded-full shadow-lg flex items-center gap-3 px-4 py-3 w-[380px] border border-slate-700">
          <button className="text-slate-400 hover:bg-slate-700 rounded-full p-1">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search locations"
            className="flex-1 outline-none text-slate-100 bg-slate-800 placeholder-slate-500"
          />
          <button className="text-slate-400 hover:bg-slate-700 rounded-full p-1">
            <Search className="w-5 h-5" />
          </button>
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="text-slate-400 hover:bg-slate-700 rounded-full p-1"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Location Details Card */}
      {selectedLocation && !showImageSlider && (
        <div className={`absolute top-5 left-5 mt-[70px] z-[1000] w-[400px] bg-slate-900 rounded-lg shadow-2xl overflow-hidden border border-slate-800 ${isClosing ? 'animate-slide-up' : 'animate-slide-down'}`}>
          <div className="relative h-[160px]">
            <img 
              src={selectedLocation.image} 
              alt={selectedLocation.name}
              className="w-full h-full object-cover"
            />
            <button 
              onClick={() => {
                setIsClosing(true);
                setTimeout(() => {
                  setSelectedLocation(null);
                  setIsClosing(false);
                }, 300);
              }}
              className="absolute top-3 right-3 w-8 h-8 bg-slate-900/90 hover:bg-slate-800 rounded-full flex items-center justify-center shadow-md"
            >
              <X className="w-5 h-5 text-slate-200" />
            </button>
          </div>
          
          <div className="p-5">
            <h2 className="text-2xl font-medium text-slate-50">{selectedLocation.name}</h2>
            {selectedLocation.country && (
              <p className="text-sm text-slate-400 mt-1">{selectedLocation.country}</p>
            )}

            <div className="mt-6">
              <h3 className="text-base font-medium text-slate-50 mb-2">Profile</h3>
              {selectedLocation.students && selectedLocation.students.length > 0 && (
                <div className="space-y-3">
                  {selectedLocation.students.map((student, idx) => (
                    <div key={idx} className="p-3 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg border border-slate-600">
                      <h4 className="font-semibold text-slate-50 text-sm">{student.name}</h4>
                      <div className="flex gap-2 mt-1 text-xs">
                        <span className="px-2 py-1 bg-blue-600 text-white rounded">Program: {student.program}</span>
                        <span className="px-2 py-1 bg-slate-600 text-white rounded">Year: {student.year}</span>
                      </div>
                      {student.bio && (
                        <p className="text-xs text-slate-300 mt-2 leading-relaxed">{student.bio}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6">
              <h3 className="text-base font-medium text-slate-50 mb-2">About {selectedLocation.name}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {selectedLocation.description}{' '}
                <span className="text-blue-400 font-medium cursor-pointer">More</span>
              </p>
            </div>

            {selectedLocation.students && selectedLocation.students.length > 0 && (
              <div className="mt-6">
                <h3 className="text-base font-medium text-slate-50 mb-3">Students from {selectedLocation.name}</h3>
                <div className="space-y-2">
                  {selectedLocation.students.map((student, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 bg-slate-800 rounded-lg border border-slate-700">
                      <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-slate-200">{student.name}</span>
                      <span className="text-xs text-blue-400 ml-auto">{student.year} {student.program}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6">
              <h3 className="text-base font-medium text-slate-50 mb-3">Photos</h3>
              <button 
                onClick={() => setShowImageSlider(true)}
                className="relative h-[140px] rounded-lg overflow-hidden group w-full"
              >
                <img 
                  src={selectedLocation.image} 
                  alt={`${selectedLocation.name} photos`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-center justify-center">
                  <div className="absolute bottom-3 left-3 px-3 py-1.5 bg-slate-900/90 text-white text-sm rounded-md flex items-center gap-2 group-hover:bg-slate-950">
                    <Image className="w-4 h-4" />
                    View Gallery
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Slider View */}
      {selectedLocation && showImageSlider && (
        <div className={`absolute top-5 left-5 mt-[70px] z-[1000] w-[400px] bg-slate-900 rounded-lg shadow-2xl overflow-hidden border border-slate-800 ${isClosing ? 'animate-slide-up' : 'animate-slide-down'}`}>
          <div className="absolute top-3 left-3 z-10">
            <button 
              onClick={() => {
                setIsClosing(true);
                setTimeout(() => {
                  setShowImageSlider(false);
                  setIsClosing(false);
                }, 300);
              }}
              className="w-8 h-8 bg-slate-900/90 hover:bg-slate-800 rounded-full flex items-center justify-center shadow-md"
            >
              <ArrowLeft className="w-5 h-5 text-slate-200" />
            </button>
          </div>
          <SlideImageView 
            images={
              selectedLocation.gallery?.map(img => ({
                id: img.title,
                src: img.url,
                title: img.title,
                description: img.description
              })) || [{
                id: '1',
                src: selectedLocation.image,
                title: selectedLocation.name,
                description: selectedLocation.country
              }]
            }
            autoPlay={true}
            autoPlayInterval={4000}
          />
        </div>
      )}

      {/* Map Controls */}
      <div className="absolute bottom-6 right-6 z-[1000] flex flex-col gap-3">
        {/* Zoom Controls */}
        <div className="bg-slate-800 rounded-lg shadow-lg overflow-hidden border border-slate-700">
          <button 
            onClick={handleZoomIn}
            className="w-10 h-10 flex items-center justify-center hover:bg-slate-700 border-b border-slate-700"
          >
            <Plus className="w-5 h-5 text-slate-300" />
          </button>
          <button 
            onClick={handleZoomOut}
            className="w-10 h-10 flex items-center justify-center hover:bg-slate-700"
          >
            <Minus className="w-5 h-5 text-slate-300" />
          </button>
        </div>

        {/* Other Controls */}
        <button className="w-10 h-10 bg-slate-800 rounded-full shadow-lg flex items-center justify-center hover:bg-slate-700 border border-slate-700">
          <Crosshair className="w-5 h-5 text-slate-300" />
        </button>
        
        <button className="w-10 h-10 bg-slate-800 rounded-full shadow-lg flex items-center justify-center hover:bg-slate-700 border border-slate-700">
          <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
            <div className="w-3 h-4 bg-amber-600 rounded-sm"></div>
          </div>
        </button>
      </div>

      {/* Layers Button */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000]">
        <button className="px-4 py-2 bg-slate-800 rounded-lg shadow-lg flex items-center gap-2 hover:bg-slate-700 border border-slate-700">
          <Layers className="w-5 h-5 text-slate-300" />
          <span className="text-sm font-medium text-slate-300">Layers</span>
        </button>
      </div>

      {/* Google Maps Logo */}
      <div className="absolute bottom-6 left-6 z-[1000] text-slate-400 text-sm font-medium">
        Map UI
      </div>

      {/* User Profile */}
      <div className="absolute top-5 right-5 z-[1000] flex items-center gap-3">
        <button className="w-10 h-10 bg-slate-800 rounded-lg shadow-lg flex items-center justify-center hover:bg-slate-700 border border-slate-700">
          <div className="grid grid-cols-3 gap-0.5">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="w-1 h-1 bg-slate-400 rounded-full"></div>
            ))}
          </div>
        </button>
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium shadow-lg">
          K
        </div>
      </div>
    </div>
  );
}

