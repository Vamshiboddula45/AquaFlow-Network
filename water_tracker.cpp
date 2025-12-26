#include <iostream>
#include <vector>
#include <queue>
#include <climits>
#include <string>
#include <algorithm>

using namespace std;

class Node {
public:
    int id;
    string name;
    float waterLevel;
    Node(int id, string name, float waterLevel = 0.0)
        : id(id), name(name), waterLevel(waterLevel) {}
};

class Pipe {
public:
    int from, to;
    float capacity;
    float currentFlow;
    bool status;
    Pipe(int from, int to, float capacity)
        : from(from), to(to), capacity(capacity), currentFlow(0.0), status(true) {}
};

class WaterNetwork {
private:
    int V;
    vector<Node> nodes;
    vector<vector<Pipe>> adjList;

public:
    WaterNetwork(int V) : V(V) {
        adjList.resize(V);
    }

    void addNode(const Node& node) {
        nodes.push_back(node);
    }

    void addPipe(int from, int to, float capacity) {
        adjList[from].emplace_back(from, to, capacity);
    }

    void updateFlow(int from, int to, float flow) {
        for (Pipe& pipe : adjList[from]) {
            if (pipe.to == to && pipe.status) {
                pipe.currentFlow = flow;
                return;
            }
        }
    }

    void showStatus() const {
        cout << "\nWater Supply Status:\n";
        for (int i = 0; i < V; ++i) {
            cout << "Node " << i << " (" << nodes[i].name << ") Water Level: "
                 << nodes[i].waterLevel << " L\n";
            for (const Pipe& pipe : adjList[i]) {
                cout << " Pipe to Node " << pipe.to
                     << " | Flow: " << pipe.currentFlow << "/" << pipe.capacity
                     << " L | Status: " << (pipe.status ? "Active" : "Broken") << "\n";
            }
        }
    }

    void findShortestPath(int src, int dest) const {
        vector<float> dist(V, INT_MAX);
        vector<int> prev(V, -1);
        dist[src] = 0;

        priority_queue<pair<float, int>, vector<pair<float, int>>, greater<pair<float, int>>> pq;
        pq.push(make_pair(0.0f, src));

        while (!pq.empty()) {
            int u = pq.top().second;
            float d = pq.top().first;
            pq.pop();
            if (d > dist[u]) continue;
            for (const Pipe& pipe : adjList[u]) {
                if (!pipe.status) continue;
                int v = pipe.to;
                float cost = 1.0f;
                if (dist[v] > dist[u] + cost) {
                    dist[v] = dist[u] + cost;
                    prev[v] = u;
                    pq.push(make_pair(dist[v], v));
                }
            }
        }

        if (dist[dest] == INT_MAX) {
            cout << " No path found from " << nodes[src].name << " to " << nodes[dest].name << "\n";
            return;
        }

        vector<int> path;
        for (int at = dest; at != -1; at = prev[at]) path.push_back(at);
        reverse(path.begin(), path.end());

        cout << "\n Shortest Path from " << nodes[src].name << " to " << nodes[dest].name << ": ";
        for (size_t i = 0; i < path.size(); ++i) {
            cout << nodes[path[i]].name;
            if (i != path.size() - 1) cout << " -> ";
        }
        cout << "\n";
    }
};

int main() {
    int V;
    cout << " Enter number of nodes in the water network: ";
    cin >> V;

    WaterNetwork wn(V);
    cin.ignore(); // Clear newline

    // Input node details
    for (int i = 0; i < V; ++i) {
        string name;
        float level;
        cout << "\n Node " << i << ":\n";
        cout << "   - Enter name: ";
        getline(cin, name);
        cout << "   - Enter water level (in liters): ";
        cin >> level;
        cin.ignore();
        wn.addNode(Node(i, name, level));
    }

    int choice;
    do {
        cout << "\n==============================\n";
        cout << " Water Supply Tracker Menu:\n";
        cout << "1. Add Pipe\n";
        cout << "2. Update Flow\n";
        cout << "3. Show Water Status\n";
        cout << "4. Find Shortest Path\n";
        cout << "0. Exit\n";
        cout << "==============================\n";
        cout << "Enter your choice: ";
        cin >> choice;

        switch (choice) {
            case 1: {
                int from, to;
                float cap;
                cout << "From Node (0 to " << V - 1 << "): ";
                cin >> from;
                cout << "To Node (0 to " << V - 1 << "): ";
                cin >> to;
                cout << "Pipe Capacity (L): ";
                cin >> cap;
                wn.addPipe(from, to, cap);
                break;
            }
            case 2: {
                int from, to;
                float flow;
                cout << "From Node: ";
                cin >> from;
                cout << "To Node: ";
                cin >> to;
                cout << "Flow Amount (L): ";
                cin >> flow;
                wn.updateFlow(from, to, flow);
                break;
            }
            case 3:
                wn.showStatus();
                break;
            case 4: {
                int src, dest;
                cout << "Enter source node (0 to " << V - 1 << "): ";
                cin >> src;
                cout << "Enter destination node (0 to " << V - 1 << "): ";
                cin >> dest;
                wn.findShortestPath(src, dest);
                break;
            }
            case 0:
                cout << " Exiting the Water Tracker...\n";
                break;
            default:
                cout << " Invalid choice. Please try again.\n";
        }
    } while (choice != 0);

    return 0;
}

