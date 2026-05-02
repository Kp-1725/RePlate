import { getCollections, getNextSequence } from "@workspace/db";

interface Node {
  id: string; // "pickup_${foodListingId}" or "ngo_${ngoId}" or "volunteer_${volunteerId}"
  lat: number;
  lng: number;
  type: "pickup" | "delivery" | "volunteer";
  expiryTime?: Date; // for pickup nodes
}

interface Edge {
  from: string;
  to: string;
  distance: number;
  travelTimeMinutes: number; // estimated travel time
}

/**
 * Haversine distance calculation
 */
function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Estimate travel time in minutes (assuming avg 30 km/h city speed)
 */
function estimateTravelTime(distanceKm: number): number {
  const avgSpeed = 30; // km/h
  return (distanceKm / avgSpeed) * 60; // convert to minutes
}

/**
 * Calculate cost for edge: distance + expiry penalty
 * Penalize routes that deliver after expiry
 */
function calculateEdgeCost(
  distance: number,
  travelTime: number,
  deliveryNodeExpiry?: Date,
): number {
  const now = new Date();
  let expiryPenalty = 0;

  if (deliveryNodeExpiry) {
    const msUntilExpiry = deliveryNodeExpiry.getTime() - now.getTime();
    const minutesUntilExpiry = msUntilExpiry / (1000 * 60);

    if (minutesUntilExpiry < travelTime) {
      // Delivery would arrive after expiry
      expiryPenalty = 1000;
    } else if (minutesUntilExpiry < travelTime + 60) {
      // Delivery within 1 hour of expiry (risky)
      expiryPenalty = (1 - minutesUntilExpiry / (travelTime + 60)) * 500;
    }
  }

  // Cost = distance (priority) + travel time + expiry penalty
  return distance + travelTime / 60 + expiryPenalty;
}

interface DijkstraState {
  cost: number;
  path: string[];
  travelTime: number;
}

/**
 * Dijkstra's algorithm for optimal route
 * Finds shortest path considering distance, travel time, and expiry urgency
 */
function dijkstra(
  nodes: Node[],
  edges: Map<string, Edge[]>,
  startNodeId: string,
  endNodeId: string,
): {
  path: string[];
  totalCost: number;
  totalDistance: number;
  totalTime: number;
} {
  const distances: Map<string, DijkstraState> = new Map();
  const unvisited = new Set<string>();

  // Initialize
  nodes.forEach((node) => {
    distances.set(node.id, {
      cost: node.id === startNodeId ? 0 : Infinity,
      path: node.id === startNodeId ? [startNodeId] : [],
      travelTime: 0,
    });
    unvisited.add(node.id);
  });

  while (unvisited.size > 0) {
    // Find unvisited node with minimum cost
    let current = "";
    let minCost = Infinity;

    unvisited.forEach((nodeId) => {
      const state = distances.get(nodeId);
      if (state && state.cost < minCost) {
        minCost = state.cost;
        current = nodeId;
      }
    });

    if (current === "" || minCost === Infinity) break;

    unvisited.delete(current);

    if (current === endNodeId) {
      const state = distances.get(endNodeId)!;
      return {
        path: state.path,
        totalCost: state.cost,
        totalDistance: state.cost, // simplified
        totalTime: state.travelTime,
      };
    }

    // Check neighbors
    const neighbors = edges.get(current) || [];
    neighbors.forEach((edge) => {
      if (unvisited.has(edge.to)) {
        const toNode = nodes.find((n) => n.id === edge.to);
        const edgeCost = calculateEdgeCost(
          edge.distance,
          edge.travelTimeMinutes,
          toNode?.expiryTime,
        );
        const newCost = minCost + edgeCost;

        const currentState = distances.get(edge.to)!;
        if (newCost < currentState.cost) {
          const state = distances.get(current)!;
          distances.set(edge.to, {
            cost: newCost,
            path: [...state.path, edge.to],
            travelTime: state.travelTime + edge.travelTimeMinutes,
          });
        }
      }
    });
  }

  // If no path found, return end node
  return {
    path: [startNodeId, endNodeId],
    totalCost: Infinity,
    totalDistance: 0,
    totalTime: 0,
  };
}

export async function optimizeDeliveryRoute(
  foodListingIds: number[],
  ngoIds: number[],
  volunteerId?: number,
) {
  const { foodListings, foodRequests, users } = await getCollections();

  // Build nodes
  const nodes: Node[] = [];
  const nodeMap: Map<string, Node> = new Map();

  // Add food pickup nodes
  for (const foodId of foodListingIds) {
    const food = await foodListings.findOne({ id: foodId });
    if (food) {
      const node: Node = {
        id: `pickup_${foodId}`,
        lat: food.pickupLat,
        lng: food.pickupLng,
        type: "pickup",
        expiryTime: food.expiryTime,
      };
      nodes.push(node);
      nodeMap.set(node.id, node);
    }
  }

  // Add NGO delivery nodes
  for (const ngoId of ngoIds) {
    const request = await foodRequests.findOne({ ngoId });
    if (request) {
      const node: Node = {
        id: `delivery_${ngoId}`,
        lat: request.lat,
        lng: request.lng,
        type: "delivery",
      };
      nodes.push(node);
      nodeMap.set(node.id, node);
    }
  }

  // Add volunteer starting point if provided
  let startNodeId = nodes[0]?.id || "";
  if (volunteerId) {
    const volunteer = await users.findOne({ id: volunteerId });
    if (volunteer && volunteer.lat && volunteer.lng) {
      const startNode: Node = {
        id: `volunteer_${volunteerId}`,
        lat: volunteer.lat,
        lng: volunteer.lng,
        type: "volunteer",
      };
      nodes.unshift(startNode);
      nodeMap.set(startNode.id, startNode);
      startNodeId = startNode.id;
    }
  }

  // Build edges (complete graph)
  const edges: Map<string, Edge[]> = new Map();
  for (const node1 of nodes) {
    const nodeEdges: Edge[] = [];
    for (const node2 of nodes) {
      if (node1.id !== node2.id) {
        const distance = calculateDistance(
          node1.lat,
          node1.lng,
          node2.lat,
          node2.lng,
        );
        const travelTime = estimateTravelTime(distance);
        nodeEdges.push({
          from: node1.id,
          to: node2.id,
          distance,
          travelTimeMinutes: travelTime,
        });
      }
    }
    edges.set(node1.id, nodeEdges);
  }

  // Find optimal route (simplified: just chain the nodes)
  let currentNode = startNodeId;
  const route: string[] = [currentNode];
  const remainingNodes = new Set(
    nodes.map((n) => n.id).filter((id) => id !== currentNode),
  );

  let totalDistance = 0;
  let totalTime = 0;

  // Greedy nearest-neighbor approach for route
  while (remainingNodes.size > 0) {
    const currentEdges = edges.get(currentNode) || [];
    let nearestNode = "";
    let nearestDistance = Infinity;

    currentEdges.forEach((edge) => {
      if (remainingNodes.has(edge.to) && edge.distance < nearestDistance) {
        nearestNode = edge.to;
        nearestDistance = edge.distance;
      }
    });

    if (nearestNode === "") break;

    route.push(nearestNode);
    remainingNodes.delete(nearestNode);
    totalDistance += nearestDistance;
    totalTime += estimateTravelTime(nearestDistance);
    currentNode = nearestNode;
  }

  return {
    route,
    nodes: route.map((nodeId) => nodeMap.get(nodeId)),
    totalDistance,
    totalTimeMinutes: totalTime,
    stopsCount: route.length,
  };
}

export async function createRouteAssignment(
  volunteerId: number,
  route: {
    route: string[];
    nodes: any[];
    totalDistance: number;
    totalTimeMinutes: number;
  },
) {
  const { routeAssignments } = await getCollections();

  const assignment = {
    id: await getNextSequence("route_assignments"),
    volunteerId,
    route: route.route,
    nodes: route.nodes,
    totalDistance: route.totalDistance,
    totalTimeMinutes: route.totalTimeMinutes,
    status: "assigned" as const,
    createdAt: new Date(),
    completedAt: null,
  };

  await routeAssignments.insertOne(assignment);
  return assignment;
}

export async function getVolunteerRoute(volunteerId: number) {
  const { routeAssignments } = await getCollections();

  const route = await routeAssignments.findOne(
    { volunteerId, status: "assigned" },
    { sort: { createdAt: -1 } },
  );

  if (!route) {
    return null;
  }

  return {
    ...route,
    createdAt:
      route.createdAt instanceof Date
        ? route.createdAt.toISOString()
        : route.createdAt,
  };
}

export async function completeRoute(assignmentId: number) {
  const { routeAssignments } = await getCollections();

  const result = await routeAssignments.findOneAndUpdate(
    { id: assignmentId },
    {
      $set: {
        status: "completed",
        completedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  return result;
}
