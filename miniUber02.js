// ============================================
// DATA STRUCTURES IMPLEMENTATION (DSA)
// ============================================

// 1. GRAPH DATA STRUCTURE
class Graph {
    constructor() {
        this.adjacencyList = new Map();
        this.locations = [];
        this.locationIndices = new Map();
    }
    
    addLocation(name) {
        if (!this.locationIndices.has(name)) {
            this.locationIndices.set(name, this.locations.length);
            this.locations.push(name);
            this.adjacencyList.set(name, []);
        }
    }
    
    addEdge(from, to, distance) {
        this.addLocation(from);
        this.addLocation(to);
        
        this.adjacencyList.get(from).push({ to, distance });
        this.adjacencyList.get(to).push({ to: from, distance });
    }
    
    // Dijkstra's Algorithm - O((V+E) log V)
    shortestPath(start, end) {
        if (!this.locationIndices.has(start) || !this.locationIndices.has(end)) {
            return { distance: Infinity, path: [] };
        }
        
        const distances = new Map();
        const previous = new Map();
        const visited = new Set();
        const pq = new PriorityQueue();
        
        // Initialize distances
        for (const location of this.locations) {
            distances.set(location, location === start ? 0 : Infinity);
        }
        
        pq.enqueue(start, 0);
        
        // Algorithm steps for visualization
        const steps = [];
        steps.push(`1️⃣ Initialize: Set ${start} distance=0, all others=∞`);
        steps.push(`2️⃣ Add ${start} to priority queue (priority=0)`);
        
        while (!pq.isEmpty()) {
            const { element: current, priority: currentDist } = pq.dequeue();
            
            steps.push(`3️⃣ Extract min from queue: ${current} (distance=${currentDist})`);
            
            if (current === end) {
                steps.push(`🎯 Destination ${end} reached!`);
                break;
            }
            
            if (visited.has(current)) {
                steps.push(`⏭️ ${current} already visited, skipping`);
                continue;
            }
            
            visited.add(current);
            steps.push(`📍 Mark ${current} as visited`);
            
            for (const neighbor of this.adjacencyList.get(current)) {
                const alt = distances.get(current) + neighbor.distance;
                
                steps.push(`   🔍 Check edge ${current} → ${neighbor.to} (${neighbor.distance}km)`);
                
                if (alt < distances.get(neighbor.to)) {
                    distances.set(neighbor.to, alt);
                    previous.set(neighbor.to, current);
                    pq.enqueue(neighbor.to, alt);
                    steps.push(`   📈 Update ${neighbor.to}: ${distances.get(neighbor.to)} → ${alt}`);
                }
            }
        }
        
        // Reconstruct path
        const path = [];
        let current = end;
        
        while (current !== undefined) {
            path.unshift(current);
            current = previous.get(current);
        }
        
        const finalDistance = distances.get(end);
        
        if (finalDistance === Infinity) {
            steps.push(`❌ No path found from ${start} to ${end}`);
        } else {
            steps.push(`4️⃣ Reconstruct path: ${path.join(' → ')}`);
            steps.push(`📏 Total distance: ${finalDistance} km`);
        }
        
        return {
            distance: finalDistance,
            path: finalDistance === Infinity ? [] : path,
            steps: steps
        };
    }
    
    // Get adjacency list representation
    getAdjacencyList() {
        let result = '';
        for (const [location, edges] of this.adjacencyList.entries()) {
            result += `${location}:\n`;
            edges.forEach(e => {
                result += `  → ${e.to} (${e.distance}km)\n`;
            });
            result += '\n';
        }
        return result;
    }
    
    // Get distance matrix
    getDistanceMatrix() {
        const n = this.locations.length;
        const matrix = Array(n).fill().map(() => Array(n).fill('∞'));
        
        for (let i = 0; i < n; i++) {
            matrix[i][i] = '0';
        }
        
        for (const [location, edges] of this.adjacencyList.entries()) {
            const i = this.locationIndices.get(location);
            for (const edge of edges) {
                const j = this.locationIndices.get(edge.to);
                matrix[i][j] = edge.distance.toString();
            }
        }
        
        return matrix;
    }
}

// 2. MIN PRIORITY QUEUE (Binary Heap)
class PriorityQueue {
    constructor() {
        this.heap = [];
        this.size = 0;
    }
    
    enqueue(element, priority) {
        const node = { element, priority };
        this.heap[this.size] = node;
        this.size++;
        this._bubbleUp(this.size - 1);
    }
    
    dequeue() {
        if (this.size === 0) return null;
        
        const min = this.heap[0];
        this.size--;
        
        if (this.size > 0) {
            this.heap[0] = this.heap[this.size];
            this._sinkDown(0);
        }
        
        this.heap[this.size] = undefined;
        return min;
    }
    
    isEmpty() {
        return this.size === 0;
    }
    
    peek() {
        return this.size > 0 ? this.heap[0] : null;
    }
    
    _bubbleUp(index) {
        const node = this.heap[index];
        
        while (index > 0) {
            const parentIndex = Math.floor((index - 1) / 2);
            const parent = this.heap[parentIndex];
            
            if (node.priority >= parent.priority) break;
            
            this.heap[parentIndex] = node;
            this.heap[index] = parent;
            index = parentIndex;
        }
    }
    
    _sinkDown(index) {
        const length = this.size;
        const node = this.heap[index];
        
        while (true) {
            let leftChildIndex = 2 * index + 1;
            let rightChildIndex = 2 * index + 2;
            let swap = null;
            
            if (leftChildIndex < length) {
                const leftChild = this.heap[leftChildIndex];
                if (leftChild.priority < node.priority) {
                    swap = leftChildIndex;
                }
            }
            
            if (rightChildIndex < length) {
                const rightChild = this.heap[rightChildIndex];
                const leftChild = this.heap[leftChildIndex];
                if ((swap === null && rightChild.priority < node.priority) ||
                    (swap !== null && rightChild.priority < leftChild.priority)) {
                    swap = rightChildIndex;
                }
            }
            
            if (swap === null) break;
            
            this.heap[index] = this.heap[swap];
            this.heap[swap] = node;
            index = swap;
        }
    }
    
    // Visualization methods
    visualizeHeap() {
        if (this.size === 0) return '<div class="empty-pq">Priority Queue is empty</div>';
        
        let html = '<div class="heap-tree">';
        
        // Build heap tree structure
        const maxLevel = Math.floor(Math.log2(this.size));
        
        for (let level = 0; level <= maxLevel; level++) {
            const levelNodes = [];
            const start = Math.pow(2, level) - 1;
            const end = Math.min(Math.pow(2, level + 1) - 1, this.size);
            
            for (let i = start; i < end; i++) {
                const node = this.heap[i];
                levelNodes.push(`
                    <div class="heap-node" data-level="${level}">
                        <div class="node-value">${node.element}</div>
                        <div class="node-priority">${node.priority}</div>
                    </div>
                `);
            }
            
            if (levelNodes.length > 0) {
                html += `<div class="heap-level">${levelNodes.join('')}</div>`;
            }
        }
        
        html += '</div>';
        return html;
    }
    
    visualizeArray() {
        if (this.size === 0) return '<div class="empty-pq">Array is empty</div>';
        
        let html = '<div class="array-container">';
        for (let i = 0; i < this.size; i++) {
            const node = this.heap[i];
            html += `
                <div class="array-item" data-index="${i}">
                    <span class="array-index">[${i}]</span>
                    <span class="array-content">${node.element}</span>
                    <span class="array-priority">(${node.priority})</span>
                </div>
            `;
        }
        html += '</div>';
        return html;
    }
}

// 3. DRIVER DATA STRUCTURE
class Driver {
    constructor(id, name, location, speed) {
        this.id = id;
        this.name = name;
        this.location = location;
        this.speed = speed;
        this.available = true;
        this.rideHistory = [];
        this.earnings = 0;
        this.totalRides = 0;
        this.rating = (4.0 + Math.random() * 1.0).toFixed(1);
    }
    
    assignRide(customerName, pickup, drop, distance, fare) {
        this.available = false;
        this.location = drop;
        this.totalRides++;
        this.earnings += fare;
        
        const rideRecord = {
            customer: customerName,
            pickup: pickup,
            drop: drop,
            distance: distance,
            fare: fare,
            timestamp: new Date().toLocaleString(),
            driverEarning: fare * 0.8
        };
        
        this.rideHistory.push(rideRecord);
        this.rating = Math.min(5.0, (parseFloat(this.rating) + 0.1).toFixed(1));
    }
    
    completeRide() {
        this.available = true;
    }
}

// ============================================
// GLOBAL VARIABLES
// ============================================

const cityGraph = new Graph();
const drivers = [];
let nextDriverId = 101;
let currentRide = null;
let liveUpdatesQueue = [];
let heroAnimationId = null;
let currentPathIndex = 0;
let pathSegments = [];

// Initialize the city map
function initializeMap() {
    // Add locations
    const locations = [
        "Airport", "Mall", "Station", "Hotel", "University",
        "Museum", "Market", "Park", "Library", "Stadium"
    ];
    
    locations.forEach(loc => cityGraph.addLocation(loc));
    
    // Add roads
    cityGraph.addEdge("Airport", "Mall", 5);
    cityGraph.addEdge("Airport", "Station", 10);
    cityGraph.addEdge("Mall", "Station", 7);
    cityGraph.addEdge("Mall", "Hotel", 3);
    cityGraph.addEdge("Mall", "Market", 6);
    cityGraph.addEdge("Station", "University", 8);
    cityGraph.addEdge("Station", "Park", 10);
    cityGraph.addEdge("Hotel", "University", 6);
    cityGraph.addEdge("Hotel", "Stadium", 9);
    cityGraph.addEdge("University", "Museum", 4);
    cityGraph.addEdge("Museum", "Market", 3);
    cityGraph.addEdge("Market", "Park", 5);
    cityGraph.addEdge("Park", "Library", 4);
    cityGraph.addEdge("Library", "Stadium", 7);
    
    // Additional connections
    cityGraph.addEdge("Airport", "Hotel", 12);
    cityGraph.addEdge("Mall", "Library", 8);
    cityGraph.addEdge("Station", "Market", 9);
    cityGraph.addEdge("University", "Park", 6);
    cityGraph.addEdge("Museum", "Stadium", 11);
    
    // Add initial drivers
    addInitialDrivers();
}

function addInitialDrivers() {
    const initialDrivers = [
        { name: "John Smith", location: "Airport", speed: 45 },
        { name: "Maria Garcia", location: "Mall", speed: 50 },
        { name: "David Chen", location: "Station", speed: 40 },
        { name: "Sarah Johnson", location: "Hotel", speed: 55 },
        { name: "Robert Kim", location: "University", speed: 48 }
    ];
    
    initialDrivers.forEach(driver => {
        const newDriver = new Driver(
            nextDriverId++,
            driver.name,
            driver.location,
            driver.speed
        );
        drivers.push(newDriver);
    });
}

// ============================================
// UI NAVIGATION FUNCTIONS
// ============================================

function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('section').forEach(section => {
        section.classList.add('hidden');
    });
    
    // Show the requested section
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.remove('hidden');
        
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
                link.classList.add('active');
            }
        });
        
        // Refresh visualizations
        if (sectionId === 'ride') {
            visualizeGraph();
            clearLiveUpdates();
            addLiveUpdate('Ready to book a ride. Enter your details.');
        } else if (sectionId === 'visualize') {
            updateGraphRepresentations();
            updatePriorityQueueVisualization();
            if (!window.chartCreated) {
                createComplexityChart();
                window.chartCreated = true;
            }
        } else if (sectionId === 'home') {
            if (!heroAnimationId) {
                createHeroGraph();
            }
        }
    }
}

// Initialize navigation
document.addEventListener('DOMContentLoaded', function() {
    // Navigation menu toggle for mobile
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            const isVisible = navMenu.style.display === 'flex';
            navMenu.style.display = isVisible ? 'none' : 'flex';
            navMenu.classList.toggle('active');
        });
    }
    
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('href').substring(1);
            showSection(sectionId);
            
            if (window.innerWidth <= 768) {
                navMenu.style.display = 'none';
                navMenu.classList.remove('active');
            }
        });
    });
    
    // Logo click to go home
    document.querySelector('.logo').addEventListener('click', () => {
        showSection('home');
    });
});

// ============================================
// MAIN FUNCTIONS
// ============================================

// 1. Add Driver Function
function addDriver() {
    const name = document.getElementById('driverName').value.trim();
    const location = document.getElementById('driverLocation').value;
    const speed = parseInt(document.getElementById('driverSpeed').value);
    
    if (!name || !location) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    if (speed < 20 || speed > 100) {
        showNotification('Speed must be between 20-100 km/h', 'error');
        return;
    }
    
    const newDriver = new Driver(nextDriverId++, name, location, speed);
    drivers.push(newDriver);
    
    updateDriversList();
    updateStatistics();
    
    showNotification(`Driver ${name} added successfully!`, 'success');
    addLiveUpdate(`Driver ${name} added to system`);
    
    // Clear form
    document.getElementById('driverName').value = '';
    document.getElementById('driverLocation').selectedIndex = 0;
    document.getElementById('driverSpeed').value = 40;
}

// 2. Find Nearest Driver (Dijkstra's Algorithm)
function findNearestDriver() {
    const customerName = document.getElementById('customerName').value.trim();
    const pickup = document.getElementById('pickupLocation').value;
    const drop = document.getElementById('dropLocation').value;
    
    if (!customerName || !pickup || !drop) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    if (pickup === drop) {
        showNotification('Pickup and drop cannot be the same', 'error');
        return;
    }
    
    // Clear previous updates and add new ones
    clearLiveUpdates();
    addLiveUpdate(`🔍 Searching for driver for ${customerName}...`);
    
    // Find available drivers
    const availableDrivers = drivers.filter(d => d.available);
    if (availableDrivers.length === 0) {
        showNotification('No available drivers at the moment', 'error');
        addLiveUpdate('❌ No available drivers found');
        return;
    }
    
    addLiveUpdate(`✅ Found ${availableDrivers.length} available drivers`);
    
    // Find nearest driver using Dijkstra's algorithm
    let nearestDriver = null;
    let minDistance = Infinity;
    let driverPath = [];
    let driverDistance = 0;
    
    for (const driver of availableDrivers) {
        const result = cityGraph.shortestPath(driver.location, pickup);
        if (result.distance < minDistance) {
            minDistance = result.distance;
            nearestDriver = driver;
            driverPath = result.path;
            driverDistance = result.distance;
        }
    }
    
    if (!nearestDriver) {
        showNotification('Could not find a route', 'error');
        addLiveUpdate('❌ Could not find route to pickup location');
        return;
    }
    
    // Calculate trip details
    const tripResult = cityGraph.shortestPath(pickup, drop);
    const tripDistance = tripResult.distance;
    const tripPath = tripResult.path;
    
    if (tripDistance === Infinity) {
        showNotification('No route exists between pickup and drop locations', 'error');
        addLiveUpdate('❌ No route exists between pickup and drop');
        return;
    }
    
    // Calculate times
    const etaPickup = (driverDistance / nearestDriver.speed) * 60;
    const tripTime = (tripDistance / nearestDriver.speed) * 60;
    
    // Calculate fare
    const baseFare = 5 + (tripDistance * 2);
    const totalDistance = driverDistance + tripDistance;
    
    // Update UI with results
    document.getElementById('resultsCard').classList.remove('hidden');
    
    // Display driver info
    document.getElementById('assignedDriver').innerHTML = `
        <div class="driver-info-card">
            <div class="driver-header">
                <div class="driver-avatar">${nearestDriver.name.charAt(0)}</div>
                <div class="driver-info-details">
                    <h4>${nearestDriver.name}</h4>
                    <p>ID: ${nearestDriver.id} | Speed: ${nearestDriver.speed} km/h</p>
                </div>
            </div>
            <div class="driver-stats">
                <p><i class="fas fa-map-marker-alt"></i> Current: ${nearestDriver.location}</p>
                <p><i class="fas fa-road"></i> Distance to pickup: ${driverDistance.toFixed(1)} km</p>
                <p><i class="fas fa-clock"></i> ETA: ${etaPickup.toFixed(1)} minutes</p>
                <p><i class="fas fa-star"></i> Rating: ${nearestDriver.rating}/5.0</p>
            </div>
        </div>
    `;
    
    // Display route info
    document.getElementById('routeInfo').innerHTML = `
        <div class="route-details">
            <p><strong>Pickup → Drop Route:</strong></p>
            <p>${tripPath.join(' → ')}</p>
            <p>Distance: ${tripDistance} km | Time: ${tripTime.toFixed(1)} min</p>
            <p><strong>Total distance (including driver to pickup):</strong> ${totalDistance.toFixed(1)} km</p>
        </div>
    `;
    
    // Display fare info
    document.getElementById('fareInfo').innerHTML = `
        <div class="fare-details">
            <p>Base fare: $5.00</p>
            <p>Distance charge (${tripDistance} km × $2): $${(tripDistance * 2).toFixed(2)}</p>
            <p><strong>Total before tip: $${baseFare.toFixed(2)}</strong></p>
        </div>
    `;
    
    // Store current ride info
    currentRide = {
        customerName: customerName,
        pickup: pickup,
        drop: drop,
        driver: nearestDriver,
        driverDistance: driverDistance,
        tripDistance: tripDistance,
        etaPickup: etaPickup,
        tripTime: tripTime,
        baseFare: baseFare,
        tripPath: tripPath,
        driverPath: driverPath
    };
    
    // Visualize the routes on graph
    visualizeGraph(pickup, drop, nearestDriver.location, tripPath, driverPath);
    
    // Show Dijkstra's algorithm steps
    displayAlgorithmSteps(tripResult.steps);
    
    // Add ride-specific live updates
    addLiveUpdate(`✅ Driver found: ${nearestDriver.name}`);
    addLiveUpdate(`📍 Pickup: ${pickup} → Drop: ${drop}`);
    addLiveUpdate(`📏 Distance: ${tripDistance} km | ETA: ${etaPickup.toFixed(1)} min`);
    addLiveUpdate(`💰 Estimated fare: $${baseFare.toFixed(2)}`);
}

// 3. Confirm Ride Function
function confirmRide() {
    if (!currentRide) {
        showNotification('No ride to confirm', 'error');
        return;
    }
    
    const ride = currentRide;
    const tip = parseFloat(document.getElementById('tipAmount').value) || 0;
    const totalFare = ride.baseFare + tip;
    
    if (tip < 0) {
        showNotification('Tip cannot be negative', 'error');
        return;
    }
    
    // Assign ride to driver
    ride.driver.assignRide(
        ride.customerName,
        ride.pickup,
        ride.drop,
        ride.tripDistance,
        totalFare
    );
    
    // Update UI
    updateDriversList();
    updateStatistics();
    
    // Show success message
    showNotification(`Ride confirmed! ${ride.driver.name} is on the way.`, 'success');
    
    // Add ride-specific live updates
    addLiveUpdate(`✅ Ride confirmed for ${ride.customerName}`);
    addLiveUpdate(`🚗 ${ride.driver.name} is heading to ${ride.pickup}`);
    addLiveUpdate(`⏱️ ETA to pickup: ${ride.etaPickup.toFixed(1)} minutes`);
    addLiveUpdate(`💰 Fare: $${totalFare.toFixed(2)} - Payment processed`);
    
    // Simulate ride completion
    setTimeout(() => {
        addLiveUpdate(`📍 Driver arrived at pickup: ${ride.pickup}`);
        addLiveUpdate(`➡️ Trip started to ${ride.drop}`);
        
        setTimeout(() => {
            ride.driver.completeRide();
            updateDriversList();
            updateStatistics();
            
            addLiveUpdate(`🎉 Ride completed! Arrived at ${ride.drop}`);
            addLiveUpdate(`⭐ Rating submitted: ${ride.driver.rating}/5.0`);
            
            // Reset form
            document.getElementById('customerName').value = '';
            document.getElementById('pickupLocation').selectedIndex = 0;
            document.getElementById('dropLocation').selectedIndex = 0;
            document.getElementById('tipAmount').value = 0;
            document.getElementById('resultsCard').classList.add('hidden');
            
            // Reset graph visualization
            visualizeGraph();
            
            currentRide = null;
        }, 2000);
    }, 2000);
}

// ============================================
// VISUALIZATION FUNCTIONS - IMPROVED
// ============================================

// 1. Graph Visualization - FIXED HEIGHT
function visualizeGraph(pickup = null, drop = null, driverLocation = null, tripPath = [], driverPath = []) {
    const canvas = document.getElementById('cityGraph');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate node positions in a circular layout
    const locations = cityGraph.locations;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 3;
    
    const nodePositions = {};
    
    // Calculate positions in a circle
    locations.forEach((location, index) => {
        const angle = (index * 2 * Math.PI) / locations.length - Math.PI / 2;
        nodePositions[location] = {
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };
    });
    
    // Draw all edges first
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    
    for (const [from, edges] of cityGraph.adjacencyList.entries()) {
        const fromPos = nodePositions[from];
        
        for (const edge of edges) {
            // Avoid drawing duplicate edges
            if (from < edge.to) {
                const toPos = nodePositions[edge.to];
                
                // Draw edge
                ctx.beginPath();
                ctx.moveTo(fromPos.x, fromPos.y);
                ctx.lineTo(toPos.x, toPos.y);
                ctx.stroke();
                
                // Draw distance label
                const midX = (fromPos.x + toPos.x) / 2;
                const midY = (fromPos.y + toPos.y) / 2;
                
                // Background for text
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(midX - 15, midY - 8, 30, 16);
                
                // Distance text
                ctx.fillStyle = '#ffd166';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(`${edge.distance}km`, midX, midY);
            }
        }
    }
    
    // Highlight driver route if provided
    if (driverPath.length > 1) {
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 4;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        
        for (let i = 0; i < driverPath.length - 1; i++) {
            const from = driverPath[i];
            const to = driverPath[i + 1];
            const fromPos = nodePositions[from];
            const toPos = nodePositions[to];
            
            if (i === 0) ctx.moveTo(fromPos.x, fromPos.y);
            ctx.lineTo(toPos.x, toPos.y);
        }
        ctx.stroke();
    }
    
    // Highlight trip path if provided
    if (tripPath.length > 1) {
        ctx.strokeStyle = '#ff006e';
        ctx.lineWidth = 5;
        ctx.setLineDash([]);
        ctx.beginPath();
        
        for (let i = 0; i < tripPath.length - 1; i++) {
            const from = tripPath[i];
            const to = tripPath[i + 1];
            const fromPos = nodePositions[from];
            const toPos = nodePositions[to];
            
            if (i === 0) ctx.moveTo(fromPos.x, fromPos.y);
            ctx.lineTo(toPos.x, toPos.y);
        }
        ctx.stroke();
        
        // Add path direction arrows
        for (let i = 0; i < tripPath.length - 1; i++) {
            const from = tripPath[i];
            const to = tripPath[i + 1];
            const fromPos = nodePositions[from];
            const toPos = nodePositions[to];
            
            // Draw arrow
            drawArrow(ctx, fromPos.x, fromPos.y, toPos.x, toPos.y, '#ff006e');
        }
    }
    
    // Draw nodes
    Object.entries(nodePositions).forEach(([location, pos]) => {
        // Determine node color and size
        let color = '#3a86ff';
        let size = 25;
        
        if (location === pickup) {
            color = '#06d6a0';
            size = 32;
        } else if (location === drop) {
            color = '#ef476f';
            size = 32;
        } else if (location === driverLocation) {
            color = '#ffd166';
            size = 30;
        }
        
        // Draw node with shadow
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Draw border
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Draw location name
        ctx.fillStyle = 'white';
        ctx.font = 'bold 13px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(location, pos.x, pos.y);
        
        // Add icon for special nodes
        let icon = '';
        if (location === pickup) icon = '📍';
        else if (location === drop) icon = '🏁';
        else if (location === driverLocation) icon = '🚗';
        
        if (icon) {
            ctx.font = '22px Arial';
            ctx.fillText(icon, pos.x, pos.y - 45);
            
            // Add label
            ctx.font = 'bold 11px Arial';
            const label = location === pickup ? 'PICKUP' : 
                         location === drop ? 'DROP' : 'DRIVER';
            ctx.fillText(label, pos.x, pos.y - 60);
        }
    });
    
    // Helper function to draw arrows
    function drawArrow(ctx, fromX, fromY, toX, toY, color) {
        const headlen = 12;
        const angle = Math.atan2(toY - fromY, toX - fromX);
        
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 3;
        
        // Starting point
        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.stroke();
        
        // Arrow head
        ctx.beginPath();
        ctx.moveTo(toX, toY);
        ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI/6), 
                   toY - headlen * Math.sin(angle - Math.PI/6));
        ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI/6), 
                   toY - headlen * Math.sin(angle + Math.PI/6));
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
}

// 2. Create Hero Graph Animation - IMPROVED
function createHeroGraph() {
    const canvas = document.getElementById('hero-graph');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Clear any existing animation
    if (heroAnimationId) {
        cancelAnimationFrame(heroAnimationId);
    }
    
    // Set up animation variables
    const nodes = 6;
    const nodeRadius = 25;
    let carPosition = { x: 0, y: 0 };
    let currentEdge = 0;
    let progress = 0;
    let direction = 1;
    
    // Calculate node positions in hexagon
    const nodePositions = [];
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) / 3;
    
    for (let i = 0; i < nodes; i++) {
        const angle = (i * 2 * Math.PI) / nodes - Math.PI / 2;
        nodePositions.push({
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle),
            label: String.fromCharCode(65 + i)
        });
    }
    
    // Define edges for animation path
    const edges = [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
        [0, 2], [1, 3], [2, 4], [3, 5], [4, 0], [5, 1]
    ];
    
    // Pre-calculate path segments
    pathSegments = [];
    for (const [from, to] of edges) {
        const start = nodePositions[from];
        const end = nodePositions[to];
        pathSegments.push({ start, end });
    }
    
    currentPathIndex = 0;
    
    function draw() {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw edges
        ctx.strokeStyle = 'rgba(58, 134, 255, 0.6)';
        ctx.lineWidth = 3;
        
        for (const [from, to] of edges) {
            const start = nodePositions[from];
            const end = nodePositions[to];
            
            ctx.beginPath();
            ctx.moveTo(start.x, start.y);
            ctx.lineTo(end.x, end.y);
            ctx.stroke();
            
            // Draw edge weight
            const midX = (start.x + end.x) / 2;
            const midY = (start.y + end.y) / 2;
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(midX - 12, midY - 6, 24, 12);
            ctx.fillStyle = '#ffd166';
            ctx.font = 'bold 10px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${Math.floor(Math.random() * 10) + 1}km`, midX, midY);
        }
        
        // Draw nodes
        nodePositions.forEach((node, i) => {
            // Node
            ctx.beginPath();
            ctx.arc(node.x, node.y, nodeRadius, 0, Math.PI * 2);
            ctx.fillStyle = '#3a86ff';
            ctx.fill();
            
            // Border
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            // Label
            ctx.fillStyle = 'white';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.label, node.x, node.y);
        });
        
        // Calculate car position along current edge
        const segment = pathSegments[currentPathIndex];
        const start = segment.start;
        const end = segment.end;
        
        carPosition.x = start.x + (end.x - start.x) * progress;
        carPosition.y = start.y + (end.y - start.y) * progress;
        
        // Draw car
        ctx.save();
        ctx.translate(carPosition.x, carPosition.y);
        
        // Car body
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#ff006e';
        ctx.fill();
        
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Car icon
        ctx.fillStyle = 'white';
        ctx.font = '18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🚗', 0, 0);
        
        ctx.restore();
        
        // Update progress
        progress += 0.01 * direction;
        
        // Change direction or move to next edge
        if (progress >= 1) {
            progress = 1;
            direction = -1;
            currentPathIndex = (currentPathIndex + 1) % pathSegments.length;
        } else if (progress <= 0) {
            progress = 0;
            direction = 1;
            currentPathIndex = (currentPathIndex + 1) % pathSegments.length;
        }
        
        // Continue animation
        heroAnimationId = requestAnimationFrame(draw);
    }
    
    // Start animation
    draw();
}

// 3. Display Dijkstra's Algorithm Steps
function displayAlgorithmSteps(steps) {
    const stepsList = document.getElementById('algoSteps');
    if (!stepsList) return;
    
    stepsList.innerHTML = '';
    
    if (!steps || steps.length === 0) {
        stepsList.innerHTML = `
            <div class="step-item">
                <i class="fas fa-info-circle"></i>
                Run Dijkstra's algorithm to see step-by-step execution
            </div>
        `;
        return;
    }
    
    steps.forEach((step, index) => {
        const stepElement = document.createElement('div');
        stepElement.className = 'step-item';
        if (index === 0 || index === steps.length - 1) {
            stepElement.classList.add('step-highlight');
        }
        
        // Add appropriate icon based on step content
        let icon = 'fas fa-info-circle';
        if (step.includes('Initialize')) icon = 'fas fa-play-circle';
        else if (step.includes('Add') || step.includes('Insert')) icon = 'fas fa-plus-circle';
        else if (step.includes('Extract')) icon = 'fas fa-arrow-up-circle';
        else if (step.includes('Check')) icon = 'fas fa-search';
        else if (step.includes('Update')) icon = 'fas fa-sync-alt';
        else if (step.includes('Reconstruct')) icon = 'fas fa-route';
        else if (step.includes('Destination')) icon = 'fas fa-flag-checkered';
        else if (step.includes('distance')) icon = 'fas fa-ruler';
        
        stepElement.innerHTML = `
            <i class="${icon}"></i>
            <span>${step}</span>
        `;
        
        stepsList.appendChild(stepElement);
    });
    
    // Scroll to top
    stepsList.scrollTop = 0;
}

// 4. Priority Queue Visualization Functions
function visualizeExtractMin() {
    const pq = getDemoPriorityQueue();
    if (pq.isEmpty()) {
        showNotification('Priority Queue is empty', 'info');
        return;
    }
    
    const min = pq.dequeue();
    addLiveUpdate(`📤 Extracted min: ${min.element} (priority: ${min.priority})`);
    updatePriorityQueueVisualization(pq);
}

function visualizeInsert() {
    const pq = getDemoPriorityQueue();
    const nodes = ['Airport', 'Mall', 'Station', 'Hotel', 'University', 'Museum', 'Market', 'Park', 'Library', 'Stadium'];
    const randomNode = nodes[Math.floor(Math.random() * nodes.length)];
    const randomPriority = Math.floor(Math.random() * 20);
    
    pq.enqueue(randomNode, randomPriority);
    addLiveUpdate(`📥 Inserted: ${randomNode} (priority: ${randomPriority})`);
    updatePriorityQueueVisualization(pq);
}

function visualizeDecreaseKey() {
    const pq = getDemoPriorityQueue();
    if (pq.isEmpty()) {
        showNotification('Priority Queue is empty', 'info');
        return;
    }
    
    // For demo, extract and reinsert with lower priority
    if (pq.size > 1) {
        const temp = pq.dequeue();
        const newPriority = Math.max(0, temp.priority - Math.floor(Math.random() * 5) - 1);
        pq.enqueue(temp.element, newPriority);
        addLiveUpdate(`🔽 Decreased key: ${temp.element} to ${newPriority}`);
        updatePriorityQueueVisualization(pq);
    }
}

function getDemoPriorityQueue() {
    const pq = new PriorityQueue();
    // Add demo data
    const demoData = [
        {element: 'Airport', priority: 0},
        {element: 'Mall', priority: 5},
        {element: 'Station', priority: 8},
        {element: 'Hotel', priority: 10},
        {element: 'University', priority: 12},
        {element: 'Museum', priority: 15}
    ];
    
    demoData.forEach(item => pq.enqueue(item.element, item.priority));
    return pq;
}

function updatePriorityQueueVisualization(pq = null) {
    const pqToUse = pq || getDemoPriorityQueue();
    
    const heapElement = document.getElementById('pqHeap');
    const arrayElement = document.getElementById('pqArray');
    
    if (heapElement) {
        heapElement.innerHTML = pqToUse.visualizeHeap();
    }
    
    if (arrayElement) {
        arrayElement.innerHTML = pqToUse.visualizeArray();
    }
}

// 5. Update Graph Representations
function updateGraphRepresentations() {
    // Update adjacency list
    const adjListElement = document.getElementById('adjacencyList');
    if (adjListElement) {
        adjListElement.textContent = cityGraph.getAdjacencyList();
    }
    
    // Update distance matrix
    const matrix = cityGraph.getDistanceMatrix();
    const locations = cityGraph.locations;
    const matrixElement = document.getElementById('distanceMatrix');
    
    if (matrixElement) {
        let tableHTML = '<thead><tr><th></th>';
        locations.forEach(loc => tableHTML += `<th>${loc}</th>`);
        tableHTML += '</tr></thead><tbody>';
        
        for (let i = 0; i < locations.length; i++) {
            tableHTML += `<tr><th>${locations[i]}</th>`;
            for (let j = 0; j < locations.length; j++) {
                const distance = matrix[i][j];
                let cellClass = '';
                if (i === j) {
                    cellClass = 'diagonal';
                } else if (distance !== '∞') {
                    cellClass = 'connected';
                } else {
                    cellClass = 'disconnected';
                }
                tableHTML += `<td class="${cellClass}">${matrix[i][j]}</td>`;
            }
            tableHTML += '</tr>';
        }
        tableHTML += '</tbody>';
        
        matrixElement.innerHTML = tableHTML;
    }
}

// 6. Create Complexity Chart
function createComplexityChart() {
    const ctx = document.getElementById('complexityChart');
    if (!ctx) return;
    
    // Clear any existing chart
    if (window.complexityChartInstance) {
        window.complexityChartInstance.destroy();
    }
    
    // Sample data for complexity comparison
    const dataPoints = [5, 10, 15, 20, 25, 30];
    
    window.complexityChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dataPoints.map(n => `n=${n}`),
            datasets: [{
                label: 'Dijkstra O((V+E)log V)',
                data: dataPoints.map(n => Math.round(n * Math.log2(n) * 1.5)),
                borderColor: '#ff006e',
                backgroundColor: 'rgba(255, 0, 110, 0.1)',
                tension: 0.4,
                borderWidth: 3,
                fill: true
            }, {
                label: 'Linear O(n)',
                data: dataPoints,
                borderColor: '#06d6a0',
                backgroundColor: 'rgba(6, 214, 160, 0.1)',
                tension: 0.4,
                borderWidth: 2,
                fill: true
            }, {
                label: 'Quadratic O(n²)',
                data: dataPoints.map(n => n * n / 10),
                borderColor: '#ffd166',
                backgroundColor: 'rgba(255, 209, 102, 0.1)',
                tension: 0.4,
                borderWidth: 2,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Algorithm Time Complexity Comparison',
                    color: 'white',
                    font: {
                        size: 16,
                        family: 'Poppins'
                    }
                },
                legend: {
                    position: 'bottom',
                    labels: {
                        color: 'white',
                        font: {
                            family: 'Poppins',
                            size: 12
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Number of Nodes (V)',
                        color: 'white'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: 'white'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Operations (Time)',
                        color: 'white'
                    },
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: 'white'
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });
}

// 7. Live Updates Functions
function addLiveUpdate(message) {
    const updatesList = document.getElementById('liveUpdates');
    if (!updatesList) return;
    
    const updateElement = document.createElement('div');
    updateElement.className = 'update-item animate-fade';
    
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    updateElement.innerHTML = `
        <i class="fas fa-broadcast-tower"></i>
        <div class="update-content">
            <span>${message}</span>
            <small>${time}</small>
        </div>
    `;
    
    updatesList.insertBefore(updateElement, updatesList.firstChild);
    
    // Keep only last 10 updates
    while (updatesList.children.length > 10) {
        updatesList.removeChild(updatesList.lastChild);
    }
}

function clearLiveUpdates() {
    const updatesList = document.getElementById('liveUpdates');
    if (updatesList) {
        updatesList.innerHTML = `
            <div class="update-item">
                <i class="fas fa-broadcast-tower"></i>
                <div class="update-content">
                    <span>Ready to book a ride. Enter your details.</span>
                    <small>${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                </div>
            </div>
        `;
    }
}

// ============================================
// UI UPDATE FUNCTIONS
// ============================================

// 1. Update Drivers List
function updateDriversList() {
    const driversList = document.getElementById('driversList');
    if (!driversList) return;
    
    driversList.innerHTML = '';
    
    if (drivers.length === 0) {
        driversList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>No drivers added yet</p>
            </div>
        `;
        return;
    }
    
    drivers.forEach(driver => {
        const driverElement = document.createElement('div');
        driverElement.className = 'driver-item';
        driverElement.onclick = () => showDriverDetails(driver.id);
        
        driverElement.innerHTML = `
            <div class="driver-avatar" style="background: ${driver.available ? '#06d6a0' : '#ef476f'}">
                ${driver.name.charAt(0)}
            </div>
            <div class="driver-info">
                <h4>${driver.name}</h4>
                <p>ID: ${driver.id} | ${driver.location} | ${driver.speed} km/h</p>
                <small>Rating: ${driver.rating}/5.0 | Rides: ${driver.totalRides}</small>
            </div>
            <div class="driver-status ${driver.available ? 'status-available' : 'status-busy'}">
                ${driver.available ? 'Available' : 'On Ride'}
            </div>
        `;
        
        driversList.appendChild(driverElement);
    });
}

// 2. Show Driver Details
function showDriverDetails(driverId) {
    const driver = drivers.find(d => d.id === driverId);
    if (!driver) return;
    
    const detailsContainer = document.getElementById('driverDetails');
    if (!detailsContainer) return;
    
    let historyHTML = '';
    if (driver.rideHistory.length > 0) {
        historyHTML = '<h4><i class="fas fa-history"></i> Recent Rides</h4>';
        driver.rideHistory.slice(-3).reverse().forEach((ride, index) => {
            historyHTML += `
                <div class="ride-history-item">
                    <div class="ride-header">
                        <strong>${ride.customer}</strong>
                        <span class="ride-fare">$${ride.fare.toFixed(2)}</span>
                    </div>
                    <p><i class="fas fa-route"></i> ${ride.pickup} → ${ride.drop} (${ride.distance}km)</p>
                    <p><i class="fas fa-clock"></i> ${ride.timestamp}</p>
                    <p><i class="fas fa-money-bill-wave"></i> Driver earned: $${ride.driverEarning.toFixed(2)}</p>
                </div>
            `;
        });
    } else {
        historyHTML = '<div class="empty-state"><i class="fas fa-history"></i><p>No rides yet</p></div>';
    }
    
    detailsContainer.innerHTML = `
        <div class="driver-details-card">
            <div class="driver-header">
                <div class="driver-avatar large">${driver.name.charAt(0)}</div>
                <div class="driver-title">
                    <h3>${driver.name}</h3>
                    <p>Driver ID: ${driver.id}</p>
                </div>
            </div>
            
            <div class="driver-stats-grid">
                <div class="stat-box">
                    <i class="fas fa-map-marker-alt"></i>
                    <div>
                        <span class="stat-label">Location</span>
                        <span class="stat-value">${driver.location}</span>
                    </div>
                </div>
                <div class="stat-box">
                    <i class="fas fa-tachometer-alt"></i>
                    <div>
                        <span class="stat-label">Speed</span>
                        <span class="stat-value">${driver.speed} km/h</span>
                    </div>
                </div>
                <div class="stat-box">
                    <i class="fas fa-car"></i>
                    <div>
                        <span class="stat-label">Total Rides</span>
                        <span class="stat-value">${driver.totalRides}</span>
                    </div>
                </div>
                <div class="stat-box">
                    <i class="fas fa-money-bill-wave"></i>
                    <div>
                        <span class="stat-label">Earnings</span>
                        <span class="stat-value">$${driver.earnings.toFixed(2)}</span>
                    </div>
                </div>
            </div>
            
            ${historyHTML}
        </div>
    `;
}

// 3. Update Statistics
function updateStatistics() {
    const totalDrivers = drivers.length;
    const availableDrivers = drivers.filter(d => d.available).length;
    const onRideDrivers = totalDrivers - availableDrivers;
    const avgSpeed = drivers.length > 0 
        ? (drivers.reduce((sum, d) => sum + d.speed, 0) / drivers.length).toFixed(1)
        : 0;
    
    document.getElementById('totalDrivers').textContent = totalDrivers;
    document.getElementById('availableDrivers').textContent = availableDrivers;
    document.getElementById('onRideDrivers').textContent = onRideDrivers;
    document.getElementById('avgSpeed').textContent = avgSpeed;
}

// 4. Show Notification
function showNotification(message, type = 'info') {
    // Remove any existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    let icon = 'info-circle';
    if (type === 'success') icon = 'check-circle';
    if (type === 'error') icon = 'exclamation-circle';
    if (type === 'warning') icon = 'exclamation-triangle';
    
    notification.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 0.75rem;
        z-index: 10000;
        transform: translateX(150%);
        transition: transform 0.3s ease;
        color: white;
        font-weight: 500;
        max-width: 400px;
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification-success {
        background: #06d6a0;
    }
    
    .notification-error {
        background: #ef476f;
    }
    
    .notification-info {
        background: #3a86ff;
    }
    
    .notification-warning {
        background: #ffd166;
        color: #333;
    }
    
    .notification i {
        font-size: 1.2rem;
    }
`;
document.head.appendChild(notificationStyles);

// ============================================
// INITIALIZATION
// ============================================

function init() {
    // Initialize map
    initializeMap();
    
    // Populate location dropdowns
    const locationSelects = [
        'driverLocation',
        'pickupLocation', 
        'dropLocation'
    ];
    
    locationSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select location</option>';
            cityGraph.locations.forEach(location => {
                const option = document.createElement('option');
                option.value = location;
                option.textContent = location;
                select.appendChild(option);
            });
        }
    });
    
    // Initialize UI
    updateDriversList();
    updateStatistics();
    updateGraphRepresentations();
    updatePriorityQueueVisualization();
    
    // Initialize visualizations
    visualizeGraph();
    createHeroGraph();
    
    // Initialize chart
    if (!window.chartCreated) {
        createComplexityChart();
        window.chartCreated = true;
    }
    
    // Add initial live updates
    clearLiveUpdates();
    
    console.log('✅ miniUBER initialized successfully!');
}

// Start the application
document.addEventListener('DOMContentLoaded', init);

// Clean up animations when leaving page
window.addEventListener('beforeunload', function() {
    if (heroAnimationId) {
        cancelAnimationFrame(heroAnimationId);
    }
});