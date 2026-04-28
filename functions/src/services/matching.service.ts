import * as admin from "firebase-admin";

// Simple distance calculation using Haversine formula
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
};

export const matchVolunteers = async (issueId: string, orgId: string, category: string, lat?: number, lng?: number) => {
  const db = admin.firestore();
  
  try {
    // 1. Fetch all active volunteers for this org
    const volunteersSnapshot = await db
      .collection("volunteers")
      .where("org_id", "==", orgId)
      .where("is_active", "==", true)
      .get();

    if (volunteersSnapshot.empty) {
      console.log(`No active volunteers found for org ${orgId}`);
      return [];
    }

    const volunteers = volunteersSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as any));

    // 2. Score volunteers based on skill match and distance
    const scoredVolunteers = volunteers.map((vol) => {
      let score = 0;
      
      // Skill match (e.g., if volunteer has 'health' skill and issue is 'health')
      if (vol.skills && vol.skills.includes(category)) {
        score += 50;
      }

      // Distance score
      let distance = Infinity;
      if (lat && lng && vol.location && vol.location.lat && vol.location.lng) {
        distance = getDistance(lat, lng, vol.location.lat, vol.location.lng);
        if (distance < 5) score += 30;
        else if (distance < 15) score += 15;
      }

      return { ...vol, score, distance };
    });

    // 3. Sort by score descending
    scoredVolunteers.sort((a, b) => b.score - a.score);

    // Return top 3 matches
    return scoredVolunteers.slice(0, 3);
  } catch (error) {
    console.error("Matching Error:", error);
    return [];
  }
};
