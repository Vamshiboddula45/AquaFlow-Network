// Modern Water Network Tracker
const nodes = [];
const links = [];
let selectedNode = null;
let highlightedPath = [];

// D3.js Setup
const width = document.getElementById('network').clientWidth;
const height = 600;

const svg = d3.select('#network')
    .append('svg')
    .attr('width', '100%')
    .attr('height', height)
    .attr('viewBox', [0, 0, width, height]);

const simulation = d3.forceSimulation()
    .force('link', d3.forceLink().id(d => d.id).distance(150))
    .force('charge', d3.forceManyBody().strength(-400))
    .force('center', d3.forceCenter(width / 2, height / 2));

// Initialize
function init() {
    setupEventListeners();
    updateVisualization();
    addStatus('Water Network Tracker initialized', 'info');
}

// Event Listeners
function setupEventListeners() {
    document.getElementById('nodeForm').addEventListener('submit', handleAddNode);
    document.getElementById('pipeForm').addEventListener('submit', handleAddPipe);
    document.getElementById('flowForm').addEventListener('submit', handleUpdateFlow);
    document.getElementById('pathForm').addEventListener('submit', handleFindPath);
}

// Handle Node Addition
async function handleAddNode(e) {
    e.preventDefault();
    const nodeName = document.getElementById('nodeName').value;
    const waterLevel = parseFloat(document.getElementById('waterLevel').value);
    
    const newNode = {
        id: nodes.length,
        name: nodeName,
        waterLevel: waterLevel,
        x: Math.random() * width,
        y: Math.random() * height
    };
    
    nodes.push(newNode);
    updateVisualization();
    addStatus(`Added node: ${nodeName}`, 'success');
    e.target.reset();
}

// Handle Pipe Addition
function handleAddPipe(e) {
    e.preventDefault();
    const fromId = parseInt(document.getElementById('fromNode').value);
    const toId = parseInt(document.getElementById('toNode').value);
    const capacity = parseFloat(document.getElementById('capacity').value);
    
    if (fromId === toId) {
        addStatus('Cannot connect node to itself', 'error');
        return;
    }
    
    const sourceNode = nodes.find(n => n.id === fromId);
    const targetNode = nodes.find(n => n.id === toId);
    
    if (!sourceNode || !targetNode) {
        addStatus('Invalid node selection', 'error');
        return;
    }
    
    links.push({
        source: sourceNode,
        target: targetNode,
        capacity: capacity,
        flow: 0,
        isActive: true,
        id: `${fromId}-${toId}`
    });
    
    updateVisualization();
    addStatus(`Added pipe: ${sourceNode.name} → ${targetNode.name}`, 'success');
    e.target.reset();
}

// Update Flow
function handleUpdateFlow(e) {
    e.preventDefault();
    const fromId = parseInt(document.getElementById('flowFromNode').value);
    const toId = parseInt(document.getElementById('flowToNode').value);
    const flow = parseFloat(document.getElementById('flowAmount').value);
    
    const link = links.find(l => 
        (l.source.id === fromId && l.target.id === toId) || 
        (l.source.id === toId && l.target.id === fromId)
    );
    
    if (!link) {
        addStatus('No pipe found', 'error');
        return;
    }
    
    if (flow > link.capacity) {
        addStatus(`Flow exceeds capacity (${link.capacity}L)`, 'error');
        return;
    }
    
    link.flow = flow;
    link.isActive = flow > 0;
    
    updateVisualization();
    addStatus(`Updated flow: ${flow}L`, 'success');
    e.target.reset();
}

// Find Path
function handleFindPath(e) {
    e.preventDefault();
    const sourceId = parseInt(document.getElementById('sourceNode').value);
    const destId = parseInt(document.getElementById('destNode').value);
    
    if (sourceId === destId) {
        addStatus('Source and destination must differ', 'error');
        return;
    }
    
    const path = findShortestPath(sourceId, destId);
    
    if (path.length === 0) {
        addStatus('No path found', 'error');
    } else {
        highlightPath(path);
        addStatus('Path highlighted', 'success');
    }
}

// Shortest Path Algorithm
function findShortestPath(sourceId, destId) {
    const queue = [[sourceId]];
    const visited = new Set([sourceId]);
    
    while (queue.length > 0) {
        const path = queue.shift();
        const node = path[path.length - 1];
        
        if (node === destId) return path;
        
        const neighbors = [];
        links.forEach(link => {
            if (link.source.id === node && !visited.has(link.target.id) && link.isActive) {
                neighbors.push(link.target.id);
            } else if (link.target.id === node && !visited.has(link.source.id) && link.isActive) {
                neighbors.push(link.source.id);
            }
        });
        
        for (const neighbor of neighbors) {
            visited.add(neighbor);
            queue.push([...path, neighbor]);
        }
    }
    
    return [];
}

// Update Visualization
function updateVisualization() {
    updateNodeSelects();
    
    // Update links
    const link = svg.selectAll('.link')
        .data(links, d => d.id);
    
    link.exit().remove();
    
    const linkEnter = link.enter()
        .append('g')
        .attr('class', 'link');
    
    linkEnter.append('line')
        .attr('class', 'link-line')
        .attr('stroke-width', 2);
    
    linkEnter.append('text')
        .attr('class', 'link-label')
        .attr('dy', -5)
        .text(d => `${d.flow || 0}/${d.capacity}L`);
    
    const linkUpdate = linkEnter.merge(link);
    
    linkUpdate.select('.link-line')
        .attr('stroke', d => {
            if (d.isHighlighted) return '#F9C74F'; // Highlight color for path
            return d.isActive ? '#6C63FF' : '#4A5568';
        })
        .attr('stroke-width', d => d.isHighlighted ? 4 : (d.isActive ? 2.5 : 2))
        .attr('opacity', d => d.isHighlighted ? 1 : 0.8);
        
    // Update link labels with more information
    linkUpdate.select('.link-label')
        .text(d => {
            const flowInfo = `${d.flow || 0}/${d.capacity}L`;
            const percentage = Math.round(((d.flow || 0) / d.capacity) * 100) + '%';
            return d.isHighlighted ? `${flowInfo} (${percentage})` : flowInfo;
        })
        .style('font-weight', d => d.isHighlighted ? 'bold' : 'normal')
        .style('font-size', d => d.isHighlighted ? '12px' : '10px')
        .style('fill', d => d.isHighlighted ? '#F9C74F' : '#A0AEC0');
    
    // Update nodes
    const node = svg.selectAll('.node')
        .data(nodes, d => d.id);
    
    node.exit().remove();
    
    const nodeEnter = node.enter()
        .append('g')
        .attr('class', 'node')
        .call(d3.drag()
            .on('start', dragstarted)
            .on('drag', dragged)
            .on('end', dragended));
    
    nodeEnter.append('circle')
        .attr('r', 20)
        .attr('fill', '#6C63FF');
    
    nodeEnter.append('text')
        .attr('class', 'node-label')
        .attr('dy', 30)
        .text(d => d.name);
    
    const nodeUpdate = nodeEnter.merge(node);
    
    nodeUpdate.select('circle')
        .attr('fill', d => highlightedPath.includes(d.id) ? '#F9C74F' : '#6C63FF')
        .attr('r', d => d === selectedNode ? 25 : 20)
        .style('stroke', d => highlightedPath.includes(d.id) ? '#F9C74F' : 'none')
        .style('stroke-width', d => highlightedPath.includes(d.id) ? '3px' : '0');
        
    // Update node labels for highlighted path
    nodeUpdate.select('.node-label')
        .style('font-weight', d => highlightedPath.includes(d.id) ? 'bold' : 'normal')
        .style('fill', d => highlightedPath.includes(d.id) ? '#F9C74F' : '#E2E8F0');
    
    // Update simulation
    simulation
        .nodes(nodes)
        .on('tick', ticked);
    
    simulation.force('link')
        .links(links);
    
    simulation.alpha(1).restart();
}

// Update node dropdowns
function updateNodeSelects() {
    const nodeSelects = [
        'fromNode', 'toNode', 'flowFromNode', 'flowToNode', 'sourceNode', 'destNode'
    ];
    
    nodeSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        const currentValue = select.value;
        
        select.innerHTML = selectId.includes('From') || selectId === 'sourceNode' 
            ? '<option value="">From Node</option>' 
            : '<option value="">To Node</option>';
        
        nodes.forEach(node => {
            const option = document.createElement('option');
            option.value = node.id;
            option.textContent = `${node.name} (${node.id})`;
            select.appendChild(option);
        });
        
        if (nodes.some(node => node.id.toString() === currentValue)) {
            select.value = currentValue;
        }
    });
}

// Highlight path and pipes
function highlightPath(path) {
    // Reset all highlights
    highlightedPath = path;
    
    // Find all links that are part of the path
    const pathLinks = [];
    for (let i = 0; i < path.length - 1; i++) {
        const sourceId = path[i];
        const targetId = path[i + 1];
        
        const link = links.find(l => 
            (l.source.id === sourceId && l.target.id === targetId) ||
            (l.source.id === targetId && l.target.id === sourceId)
        );
        
        if (link) {
            pathLinks.push(link.id);
        }
    }
    
    // Store highlighted links
    links.forEach(link => {
        link.isHighlighted = pathLinks.includes(link.id);
    });
    
    updateVisualization();
}

// Add status message
function addStatus(message, type = 'info') {
    const statusItem = document.createElement('div');
    statusItem.className = `status-item ${type}`;
    statusItem.innerHTML = `[${new Date().toLocaleTimeString()}] ${message}`;
    const statusDiv = document.getElementById('status');
    statusDiv.insertBefore(statusItem, statusDiv.firstChild);
}

// D3.js simulation functions
function ticked() {
    svg.selectAll('.link-line')
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);
    
    svg.selectAll('.link-label')
        .attr('x', d => (d.source.x + d.target.x) / 2)
        .attr('y', d => (d.source.y + d.target.y) / 2);
    
    svg.selectAll('.node')
        .attr('transform', d => `translate(${d.x},${d.y})`);
}

function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
    selectedNode = d;
    updateVisualization();
}

function dragged(event, d) {
    // Get SVG dimensions
    const svgRect = svg.node().getBoundingClientRect();
    const padding = 20; // Padding from the edges
    
    // Calculate boundaries
    const minX = padding;
    const maxX = width - padding;
    const minY = padding;
    const maxY = height - padding;
    
    // Constrain position within boundaries
    d.fx = Math.max(minX, Math.min(event.x, maxX));
    d.fy = Math.max(minY, Math.min(event.y, maxY));
    
    // Update visualization immediately for smoother dragging
    updateVisualization();
}

function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    
    // Get SVG dimensions
    const svgRect = svg.node().getBoundingClientRect();
    const padding = 20; // Padding from the edges
    
    // Calculate boundaries
    const minX = padding;
    const maxX = width - padding;
    const minY = padding;
    const maxY = height - padding;
    
    // Constrain final position within boundaries
    d.fx = Math.max(minX, Math.min(event.x, maxX));
    d.fy = Math.max(minY, Math.min(event.y, maxY));
    
    // Update visualization
    updateVisualization();
}

// Initialize on load
window.addEventListener('load', init);
