#include <iostream>
#include <vector>
#include <string>
#include <unordered_map>
#include <queue>
#include <climits>
#include <algorithm>

using namespace std;

// -----------------------------------------------------------
// STRUCTURES
// -----------------------------------------------------------

struct Driver {
    int id;
    string name;
    string location;
    double speed;
    bool available;
    vector<string> rideHistory;
};

struct Customer {
    int id;
    string name;
    string pickup;
    string drop;
};

struct Edge {
    int to;
    int distance;
};

// -----------------------------------------------------------
// GLOBAL VARIABLES
// -----------------------------------------------------------

unordered_map<string, int> locationId;
vector<string> idToLocation;
vector<vector<Edge>> cityGraph;
vector<Driver> drivers;
vector<Customer> customers;

// -----------------------------------------------------------
// GRAPH FUNCTIONS
// -----------------------------------------------------------

void addLocation(const string &name) {
    if (locationId.count(name) == 0) {
        locationId[name] = idToLocation.size();
        idToLocation.push_back(name);
        cityGraph.push_back(vector<Edge>());
    }
}

void addRoad(const string &from, const string &to, int distance) {
    int u = locationId[from];
    int v = locationId[to];
    cityGraph[u].push_back({v, distance});
    cityGraph[v].push_back({u, distance});
}

pair<int, vector<int>> dijkstra(int s, int d, vector<vector<Edge>>& cityGraph) {
    int n = cityGraph.size();
    vector<int> dist(n, INT_MAX);
    vector<int> parent(n, -1);

    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;

    dist[s] = 0;
    pq.push({0, s});

    while (!pq.empty()) {
        auto top = pq.top();
        pq.pop();

        int du = top.first;
        int u  = top.second;

        if (du != dist[u]) continue;

        for (auto &e : cityGraph[u]) {
            int v = e.to;
            int w = e.distance;

            if (dist[v] > du + w) {
                dist[v] = du + w;
                parent[v] = u;
                pq.push({dist[v], v});
            }
        }
    }

    if (dist[d] == INT_MAX)
        return {INT_MAX, {}}; // unreachable

    vector<int> path;
    int cur = d;

    while (cur != -1) {
        path.push_back(cur);
        cur = parent[cur];
    }

    reverse(path.begin(), path.end());
    return {dist[d], path};
}

// -----------------------------------------------------------
// DRIVER & CUSTOMER FUNCTIONS
// -----------------------------------------------------------

void addDriver() {
    Driver d;

    cout << "Enter Driver ID: ";
    cin >> d.id;
    cin.ignore();

    cout << "Enter Driver Name: ";
    getline(cin, d.name);

    cout << "Enter Driver Location: ";
    getline(cin, d.location);

    cout << "Enter Driver Speed (km/h): ";
    cin >> d.speed;

    d.available = true;
    drivers.push_back(d);

    cout << "Driver added successfully!\n";
}

Driver* findNearestDriver(const string &pickup) {
    int minDist = INT_MAX;
    Driver* nearest = nullptr;

    for (auto &d : drivers) {
        if (d.available) {

            auto result = dijkstra(
                locationId[d.location], 
                locationId[pickup], 
                cityGraph
            );

            if (result.first < minDist) {
                minDist = result.first;
                nearest = &d;
            }
        }
    }
    return nearest;
}

void requestRide() {
    Customer c;

    cout << "Enter Customer ID: ";
    cin >> c.id;
    cin.ignore();

    cout << "Enter Customer Name: ";
    getline(cin, c.name);

    cout << "Enter Pickup Location: ";
    getline(cin, c.pickup);

    cout << "Enter Drop Location: ";
    getline(cin, c.drop);

    Driver* driver = findNearestDriver(c.pickup);

    if (!driver) {
        cout << "❌ No available drivers!\n";
        return;
    }

    auto toPickup = dijkstra(
        locationId[driver->location], 
        locationId[c.pickup], 
        cityGraph
    );

    auto trip = dijkstra(
        locationId[c.pickup], 
        locationId[c.drop], 
        cityGraph
    );

    double etaPickup = (toPickup.first / driver->speed) * 60;
    double tripTime = (trip.first / driver->speed) * 60;

    cout << "\n🚗 Driver Found: " << driver->name << "\n";
    cout << "Distance to pickup: " << toPickup.first << " km\n";
    cout << "ETA: " << etaPickup << " minutes\n\n";

    cout << "📍 Trip Distance: " << trip.first << " km\n";
    cout << "Trip Time: " << tripTime << " minutes\n";

    cout << "Route: ";
    for (int x : trip.second) cout << idToLocation[x] << " -> ";
    cout << "END\n";

    double fare = 5 + 2 * trip.first;
    cout << "Base Fare: $" << fare << "\n";

    char tipChoice;
    cout << "Add tip? (Y/N): ";
    cin >> tipChoice;

    if (tipChoice == 'Y' || tipChoice == 'y') {
        double tip;
        cout << "Enter tip amount: $";
        cin >> tip;
        fare += tip;
    }

    cout << "Total Paid: $" << fare << "\n";

    driver->available = true;
    driver->location = c.drop;

    driver->rideHistory.push_back(
        "Ride for " + c.name + 
        " | From " + c.pickup + 
        " to " + c.drop + 
        " | Fare: $" + to_string(fare)
    );

    customers.push_back(c);

    cout << "\nRide Completed.\n";
}

void showDrivers() {
    cout << "\n----- DRIVER LIST -----\n";
    for (auto &d : drivers) {
        cout << "ID: " << d.id
             << " | Name: " << d.name
             << " | Location: " << d.location
             << " | Available: " << (d.available ? "Yes" : "No")
             << "\n";
    }
}

void showDriverHistory() {
    int id;
    cout << "Enter Driver ID: ";
    cin >> id;

    for (auto &d : drivers) {
        if (d.id == id) {
            cout << "\n--- Ride History for " << d.name << " ---\n";
            if (d.rideHistory.empty())
                cout << "No rides yet.\n";
            else
                for (auto &h : d.rideHistory)
                    cout << h << "\n";
            return;
        }
    }

    cout << "Driver not found.\n";
}

// -----------------------------------------------------------
// MENU
// -----------------------------------------------------------

void menu() {
    while (true) {
        cout << "\n========== MINI UBER MENU ==========\n";
        cout << "1. Add Driver\n";
        cout << "2. Request Ride\n";
        cout << "3. Show All Drivers\n";
        cout << "4. Driver Ride History\n";
        cout << "5. Exit\n";
        cout << "Choose: ";

        int ch;
        cin >> ch;
        cin.ignore();

        if (ch == 1) addDriver();
        else if (ch == 2) requestRide();
        else if (ch == 3) showDrivers();
        else if (ch == 4) showDriverHistory();
        else if (ch == 5) break;
        else cout << "Invalid option!\n";
    }
}

// -----------------------------------------------------------
// SAMPLE MAP
// -----------------------------------------------------------

void setupMap() {
    // Locations
    addLocation("Airport");
    addLocation("Mall");
    addLocation("Station");
    addLocation("Hotel");
    addLocation("University");
    addLocation("Museum");
    addLocation("Market");
    addLocation("Park");
    addLocation("Library");
    addLocation("Stadium");

    // Roads (bidirectional)
    addRoad("Airport", "Mall", 5);
    addRoad("Airport", "Station", 10);
    addRoad("Mall", "Station", 7);
    addRoad("Mall", "Hotel", 3);
    addRoad("Station", "University", 8);
    addRoad("Hotel", "University", 6);
    addRoad("University", "Museum", 4);
    addRoad("Museum", "Market", 3);
    addRoad("Mall", "Market", 6);
    addRoad("Market", "Park", 5);
    addRoad("Park", "Library", 4);
    addRoad("Library", "Stadium", 7);
    addRoad("Hotel", "Stadium", 9);
    addRoad("Station", "Park", 10);
}


// -----------------------------------------------------------
// MAIN
// -----------------------------------------------------------

int main() {
    cout << "Welcome to MINI UBER (Advanced Version)\n";
    setupMap();
    menu();
    return 0;
}
