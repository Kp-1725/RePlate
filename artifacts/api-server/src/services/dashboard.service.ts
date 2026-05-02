import { getCollections } from "@workspace/db";

export async function getDashboardStats() {
  const now = new Date();
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const { deliveries, foodListings, foodRequests, users } = await getCollections();

  const [
    deliveredResult,
    deliveredQtyResult,
    activeListingsResult,
    openRequestsResult,
    pendingDeliveriesResult,
    activeVolunteersResult,
    expiringResult,
    todayDonationsResult,
  ] = await Promise.all([
    deliveries.countDocuments({ status: "delivered" }),
    deliveries
      .aggregate([
        { $match: { status: "delivered" } },
        { $group: { _id: null, total: { $sum: "$allocatedQuantity" } } },
      ])
      .toArray(),
    foodListings.countDocuments({ status: "available" }),
    foodRequests.countDocuments({ status: "open" }),
    deliveries.countDocuments({ status: "pending" }),
    users.countDocuments({ role: "volunteer" }),
    foodListings.countDocuments({
      expiryTime: { $gte: now, $lte: twoHoursLater },
      status: "available",
    }),
    foodListings.countDocuments({ createdAt: { $gte: todayStart } }),
  ]);

  const totalFoodKg = Number(deliveredQtyResult[0]?.total ?? 0);

  return {
    totalMealsDelivered: deliveredResult,
    totalFoodSavedKg: totalFoodKg,
    co2SavedKg: totalFoodKg * 2.5,
    activeVolunteers: activeVolunteersResult,
    activeFoodListings: activeListingsResult,
    openRequests: openRequestsResult,
    pendingDeliveries: pendingDeliveriesResult,
    todayDonations: todayDonationsResult,
    expiringIn2Hours: expiringResult,
  };
}

export async function getRecentActivity() {
  const { foodListings, foodRequests, deliveries } = await getCollections();
  const [recentListings, recentRequests, recentDeliveries] = await Promise.all([
    foodListings.find().sort({ createdAt: -1 }).limit(5).toArray(),
    foodRequests.find().sort({ createdAt: -1 }).limit(5).toArray(),
    deliveries.find().sort({ createdAt: -1 }).limit(5).toArray(),
  ]);

  const activities = [
    ...recentListings.map((l, i) => ({
      id: i + 1,
      type: "donation" as const,
      title: `Food Donated: ${l.foodName}`,
      description: `${l.quantity} ${l.unit} of ${l.foodType} available for pickup`,
      timestamp: l.createdAt.toISOString(),
      urgency: null as null,
    })),
    ...recentRequests.map((r, i) => ({
      id: i + 100,
      type: "request" as const,
      title: "Food Requested",
      description: `${r.requiredQuantity} ${r.unit} needed — urgency: ${r.urgency}`,
      timestamp: r.createdAt.toISOString(),
      urgency: r.urgency as "low" | "medium" | "high",
    })),
    ...recentDeliveries.map((d, i) => ({
      id: i + 200,
      type: "delivery" as const,
      title: `Delivery ${d.status}`,
      description: `${d.allocatedQuantity}kg en route`,
      timestamp: d.createdAt.toISOString(),
      urgency: null as null,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 15);

  return activities;
}

export async function getMapData() {
  const { foodListings, foodRequests, deliveries } = await getCollections();
  const [foodListingRecords, requestRecords, deliveryRecords] = await Promise.all([
    foodListings.find().toArray(),
    foodRequests.find().toArray(),
    deliveries.find().toArray(),
  ]);

  return {
    foodListings: foodListingRecords.map((l) => ({
      ...l,
      expiryTime: l.expiryTime.toISOString(),
      createdAt: l.createdAt.toISOString(),
      donor: null,
    })),
    requests: requestRecords.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      ngo: null,
    })),
    deliveries: deliveryRecords.map((d) => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
      deliveredAt: d.deliveredAt?.toISOString() ?? null,
      foodListing: null,
      request: null,
      volunteer: null,
    })),
  };
}