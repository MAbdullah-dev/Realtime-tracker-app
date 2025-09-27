const socket = io();
const map = L.map('map').setView([0, 0], 10);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Store markers for each user by socket.id
const markers = {};

if (navigator.geolocation) {
  navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      socket.emit('sendLocation', { latitude, longitude });
    },
    (error) => {
      console.error('Error getting location:', error);
    },
    {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 5000,
    }
  );
}

// When receiving another user’s location
socket.on('receiveLocation', ({ coords, id }) => {
  console.log('New location received:', coords, id);

  if (markers[id]) {
    // Update marker position if it exists
    markers[id].setLatLng([coords.latitude, coords.longitude]);
  } else {
    // Create new marker for this user
    markers[id] = L.marker([coords.latitude, coords.longitude])
      .addTo(map)
      .bindPopup(`User ID: ${id}`);
  }

  // Center map on this user (optional)
  map.setView([coords.latitude, coords.longitude], 16);
});

// When a user disconnects
socket.on('userDisconnected', ({ id }) => {
  console.log('User disconnected:', id);

  if (markers[id]) {
    map.removeLayer(markers[id]); // Remove their marker
    delete markers[id];           // Clean up
  }
});
