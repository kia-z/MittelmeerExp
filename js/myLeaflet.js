var map = L.map('map').setView([36.6368, 17.8730], 5);

var baseMaps = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// Initialize layer control
var myLayersControl = L.control.layers(null, null).addTo(map);

// Store all overlay layers for clear all functionality
var allOverlayLayers = [];

// Add Icons
var ProjectsIcons = L.Icon.extend({
    options: {
        shadowUrl: '/MittelmeerExp/img/shadow.png',
        iconSize:     [32, 32],
        shadowSize:   [2, 2],
        iconAnchor:   [12, 20],
        shadowAnchor: [8, 15],
        popupAnchor:  [0, -15]
    }
});

var Objects = new ProjectsIcons({iconUrl: "https://cdn-icons-png.flaticon.com/128/2579/2579648.png"});
var Texts = new ProjectsIcons({iconUrl: "/MittelmeerExp/img/book.png", iconSize: [25, 25]});
var Languages = new ProjectsIcons({iconUrl: "https://cdn-icons-png.flaticon.com/128/3269/3269817.png"});

// Theme-based icon mapping
const themeIcons = {
    'Objects': Objects,
    'Texts': Texts,
    'Languages': Languages
};

// Helper function to generate colors for methods
function getColorForMethod(method) {
    const colors = {
        'Cabotage': '#3388ff',
        'Unknown': '#868e96'
    };
    return colors[method] || '#' + Math.floor(Math.random()*16777215).toString(16);
}

// Fetch and add projects from Google Sheets
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbyPPG0aKkf43MrNAKZVeiC5A7zntyODm7SgcU3ER1bZqSNoRfpMSMVhCVYNqqNQit5jBA/exec';

fetch(SHEET_URL)
    .then(response => response.json())
    .then(projects => {
        const methodGroups = {};
        const timeGroups = {};
        const themeGroups = {};
        const methodCoordinates = {}; // Store coordinates for polylines

        console.log('Data received from Google Sheets:', projects);
        console.log('First project structure:', projects[0]);

        projects.forEach((project, index) => {
            // Get coordinates from sheet columns (Google Sheet uses capitalized names)
            const lat = parseFloat(project.Latitude);
            const lng = parseFloat(project.Longitude);
            
            console.log(`Project ${index}:`, project['Project name'], 'lat:', lat, 'lng:', lng);
            
            if (isNaN(lat) || isNaN(lng)) {
                console.warn(`Invalid coordinates for project:`, project['Project name'], 'Full project:', project);
                return;
            }
            
            // Create marker with icon based on theme
            const icon = themeIcons[project.Theme] || Texts;
            const popup = `<strong>${project['Project name']}</strong><br>
                           Location: ${project.Location}<br>
                           Theme: ${project.Theme}<br>
                           Method: ${project.Method}<br>
                           Period: ${project['Time Period']}`;
            
            const marker = L.marker([lat, lng], {icon: icon})
                .bindPopup(popup)
                .bindTooltip(project['Project name'] || project.Location);
            
            // Add to method groups
            const method = project.Method || 'Unknown';
            if (!methodGroups[method]) {
                methodGroups[method] = [];
                methodCoordinates[method] = [];
            }
            methodGroups[method].push(marker);
            methodCoordinates[method].push([lat, lng]);
            
            // Add to time groups
            const period = project['Time Period'] || 'Unknown';
            if (!timeGroups[period]) {
                timeGroups[period] = [];
            }
            timeGroups[period].push(marker);
            
            // Add to theme groups
            const theme = project.Theme || 'Unknown';
            if (!themeGroups[theme]) {
                themeGroups[theme] = [];
            }
            themeGroups[theme].push(marker);
        });
        
        // Add custom CSS to hide checkboxes for headers
        const style = document.createElement('style');
        style.textContent = `
            .leaflet-control-layers-overlays label:has(strong) input[type="checkbox"] {
                display: none;
            }
            .leaflet-control-layers-overlays label:has(strong) {
                pointer-events: none;
                font-size: 14px;
                margin-top: 8px;
            }
            .clear-all-filters {
                background-color: #f44336;
                color: white;
                border: none;
                padding: 8px 12px;
                margin: 8px 0;
                cursor: pointer;
                width: 100%;
                font-weight: bold;
                border-radius: 4px;
            }
            .clear-all-filters:hover {
                background-color: #d32f2f;
            }
            .show-all-filters {
                background-color: #4CAF50;
                color: white;
                border: none;
                padding: 8px 12px;
                margin: 8px 0;
                cursor: pointer;
                width: 100%;
                font-weight: bold;
                border-radius: 4px;
            }
            .clear-all-filters:hover {
                background-color: #125330;
            }
        `;
        document.head.appendChild(style);
        
// Function to insert buttons
function insertControlButtons() {
    const overlaysDiv = document.querySelector('.leaflet-control-layers-overlays');
    if (!overlaysDiv) return;
    
    // Check if buttons already exist to avoid duplicates
    if (overlaysDiv.querySelector('.clear-all-filters')) return;
    
    // Create "Clear All Filters" button
    const clearButton = document.createElement('button');
    clearButton.className = 'clear-all-filters';
    clearButton.textContent = 'Clear All Filters';
    clearButton.onclick = function(e) {
        e.stopPropagation();
        allOverlayLayers.forEach(layer => {
            if (map.hasLayer(layer)) {
                map.removeLayer(layer);
            }
        });
    };
    
    // Create "Show All Projects" button
    const showAllButton = document.createElement('button');
    showAllButton.className = 'show-all-filters';
    showAllButton.textContent = 'Show All Projects';
    showAllButton.onclick = function(e) {
        e.stopPropagation();
        allOverlayLayers.forEach(layer => {
            if (!map.hasLayer(layer)) {
                map.addLayer(layer);
            }
        });
    };
    
    // Insert buttons at the top
    overlaysDiv.insertBefore(showAllButton, overlaysDiv.firstChild);
    overlaysDiv.insertBefore(clearButton, overlaysDiv.firstChild);
}

// Insert buttons initially
setTimeout(insertControlButtons, 100);

// Re-insert buttons whenever the layer control updates
map.on('overlayadd overlayremove', function() {
    setTimeout(insertControlButtons, 10);
});
        
        // Add section headers and overlays with simplified naming
        
        // METHOD section
        myLayersControl.addOverlay(L.featureGroup([]), '<strong>METHOD</strong>');
        Object.keys(methodGroups).forEach(method => {
            const fg = L.featureGroup(methodGroups[method]);
            
            // Create polyline if there are 2+ points with this method
            if (methodCoordinates[method] && methodCoordinates[method].length >= 2) {
                const polyline = L.polyline(methodCoordinates[method], {
                    color: getColorForMethod(method),
                    weight: 6,
                    opacity: 0.8,
                    dashArray: '5, 10'
                });
                fg.addLayer(polyline);
            }
            
            allOverlayLayers.push(fg);
            myLayersControl.addOverlay(fg, `  ${method}`);
        });
        
        // THEME section
        myLayersControl.addOverlay(L.featureGroup([]), '<strong>MATERIAL</strong>');
        Object.keys(themeGroups).forEach(theme => {
            const fg = L.featureGroup(themeGroups[theme]);
            allOverlayLayers.push(fg);
            myLayersControl.addOverlay(fg, `  ${theme}`);
        });

              // TIME section
        myLayersControl.addOverlay(L.featureGroup([]), '<strong>PERIOD</strong>');
        Object.keys(timeGroups).forEach(period => {
            const fg = L.featureGroup(timeGroups[period]);
            allOverlayLayers.push(fg);
            myLayersControl.addOverlay(fg, `  ${period}`);
        });
        
        console.log('Map loaded successfully with', projects.length, 'projects');
    })
    .catch(error => console.error('Error loading projects:', error));

// Get form elements
const findCoordsCheckbox = document.getElementById('findCoordinates');
const latInput = document.getElementById('latitude');
const lngInput = document.getElementById('longitude');

// Popup for coordinates
let popupCoord = L.popup();
let coordinatePickerActive = false;

// Function to handle map clicks
function onMapClick(e) {
  if (!coordinatePickerActive) return; // Only work if checkbox is checked
  
  const lat = e.latlng.lat.toFixed(6);
  const lng = e.latlng.lng.toFixed(6);
  
  // Update form fields
  latInput.value = lat;
  lngInput.value = lng;
  
  // Show popup with formatted coordinates
  popupCoord
    .setLatLng(e.latlng)
    .setContent(`
      <strong>These are your coordinates:</strong><br>
      • Latitude: ${lat}<br>
      • Longitude: ${lng}
    `)
    .openOn(map);
}

// Toggle coordinate picker on/off
findCoordsCheckbox.addEventListener('change', function() {
  coordinatePickerActive = this.checked;
  
  if (coordinatePickerActive) {
    map.getContainer().style.cursor = 'crosshair';
    // Optional: show a message
    L.popup()
      .setLatLng(map.getCenter())
      .setContent('Click anywhere on the map to set coordinates')
      .openOn(map);
  } else {
    map.getContainer().style.cursor = '';
    map.closePopup();
  }
});

// Attach click handler to map
map.on('click', onMapClick);
