# Water Distribution Network Simulator

## Project Overview
This project simulates and visualizes water distribution networks using graph algorithms. It helps in analyzing water flow, identifying optimal paths, and detecting potential issues in water distribution systems.

## Core Concepts

### 1. Graph Representation
The water network is modeled as a directed graph where:
- **Nodes** represent water junctions, sources, or endpoints
- **Edges** represent pipes with properties:
  - Flow capacity
  - Current flow rate
  - Pipe length
  - Diameter
  - Friction factor

### 2. System Architecture

#### Frontend Components:
- **Canvas Interface**: Interactive area for network visualization
- **Control Panel**: For managing simulation parameters
- **Node/Edge Properties**: For configuring network elements
- **Simulation Controls**: Start, pause, and reset functionality

#### Backend Logic:
- **Graph Data Structure**: Manages nodes and edges
- **Flow Calculation Engine**: Implements hydraulic calculations
- **Pathfinding Module**: Implements various graph algorithms
- **Simulation Controller**: Manages the simulation state

## Implementation Details

### 1. Graph Initialization
```javascript
class WaterNetwork {
  constructor() {
    this.nodes = new Map(); // Node ID -> Node Object
    this.edges = [];        // List of all edges
    this.sources = new Set(); // Source nodes
    this.sinks = new Set();   // Sink/destination nodes
  }
}
```

### 2. Node Structure
```javascript
class Node {
  constructor(id, x, y, type = 'junction') {
    this.id = id;
    this.x = x;
    this.y = y;
    this.type = type; // 'source', 'sink', 'junction'
    this.pressure = 0;
    this.demand = 0;  // Negative for supply, positive for demand
    this.connections = []; // Connected edges
  }
}
```

### 3. Edge Structure
```javascript
class Edge {
  constructor(from, to, properties = {}) {
    this.from = from;  // Source node ID
    this.to = to;      // Target node ID
    this.flow = 0;     // Current flow rate
    this.capacity = properties.capacity || 100; // Max flow capacity
    this.diameter = properties.diameter || 0.15; // in meters
    this.length = properties.length || 100;    // in meters
    this.friction = properties.friction || 0.01; // Friction factor
  }
}
```

## Key Algorithms

### 1. Shortest Path (Dijkstra's)
Finds the most efficient path between two nodes considering pipe lengths.

```javascript
function findShortestPath(graph, startId, endId) {
  const distances = {};
  const previous = {};
  const unvisited = new Set();
  
  // Initialize distances
  graph.nodes.forEach((_, nodeId) => {
    distances[nodeId] = Infinity;
    previous[nodeId] = null;
    unvisited.add(nodeId);
  });
  distances[startId] = 0;
  
  // Main algorithm loop
  while (unvisited.size > 0) {
    const current = getNodeWithMinDistance(distances, unvisited);
    if (current === endId) break;
    
    unvisited.delete(current);
    
    // Update distances to neighbors
    const neighbors = getNeighbors(graph, current);
    for (const neighbor of neighbors) {
      const edge = getEdge(graph, current, neighbor);
      const distance = distances[current] + edge.length;
      
      if (distance < distances[neighbor]) {
        distances[neighbor] = distance;
        previous[neighbor] = current;
      }
    }
  }
  
  return buildPath(previous, endId);
}
```

### 2. Maximum Flow (Ford-Fulkerson)
Calculates the maximum water flow through the network.

```javascript
function calculateMaxFlow(graph, sourceId, sinkId) {
  // Create residual graph
  const residualGraph = createResidualGraph(graph);
  let maxFlow = 0;
  
  // Find augmenting paths until none exist
  while (true) {
    const { path, minCapacity } = findAugmentingPath(residualGraph, sourceId, sinkId);
    if (minCapacity === 0) break;
    
    // Update residual capacities
    updateResidualCapacities(residualGraph, path, minCapacity);
    maxFlow += minCapacity;
  }
  
  return maxFlow;
}
```

## Simulation Loop

```javascript
class Simulation {
  constructor(network) {
    this.network = network;
    this.time = 0;
    this.isRunning = false;
    this.timeStep = 1; // seconds
  }
  
  start() {
    this.isRunning = true;
    this.simulationLoop();
  }
  
  stop() {
    this.isRunning = false;
  }
  
  simulationLoop() {
    if (!this.isRunning) return;
    
    // 1. Update network state
    this.updatePressures();
    this.calculateFlows();
    this.updateDemands();
    
    // 2. Update visualization
    this.renderNetwork();
    
    // 3. Continue loop
    this.time += this.timeStep;
    requestAnimationFrame(() => this.simulationLoop());
  }
  
  updatePressures() {
    // Implement pressure calculations based on network state
  }
  
  calculateFlows() {
    // Calculate flows through each pipe
  }
  
  updateDemands() {
    // Update node demands based on time of day, etc.
  }
  
  renderNetwork() {
    // Update visualization
  }
}
```

## Running the Simulation

1. **Setup**:
   ```bash
   # Clone the repository
   git clone [repository-url]
   cd water-tracker
   
   # Open in browser
   open index.html
   ```

2. **Basic Usage**:
   - Left-click to add nodes
   - Right-click on a node to set as source/sink
   - Drag between nodes to create pipes
   - Adjust pipe properties in the sidebar
   - Use simulation controls to start/stop

## Advanced Features

### 1. Leak Detection
Implements algorithms to detect and locate leaks in the network by analyzing pressure drops and flow anomalies.

### 2. Demand Prediction
Uses historical data to predict future water demands at different nodes.

### 3. Optimization
Suggests pipe upgrades or routing changes to improve network efficiency.

## Performance Considerations
- Uses spatial partitioning for efficient node lookup
- Implements incremental updates for large networks
- Optimized rendering using canvas layers

## Dependencies
- Modern web browser with ES6+ support
- No external libraries required

## Future Work
- 3D visualization of underground networks
- Real-time sensor data integration
- Machine learning for predictive maintenance
- Mobile application version

## Contributing
Contributions are welcome! Please follow the standard fork and pull request workflow.

## License
[MIT License](LICENSE)
