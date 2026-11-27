export const SERVICES = [
  { id: "standard", title: "Standard clean", from: 169, desc: "Dusting, vacuuming, mopping, kitchen surfaces and bathrooms refreshed top to bottom.", items: ["All rooms dusted and vacuumed", "Kitchen counters and sink", "Bathrooms sanitized", "Floors mopped"] },
  { id: "deep", title: "Deep clean", from: 270, desc: "A detailed reset for homes that need extra attention, from baseboards to grout lines.", items: ["Everything in Standard", "Baseboards and door frames", "Grout and tile detailing", "Light fixtures and vents"] },
  { id: "move", title: "Move-in / move-out", from: 321, desc: "Empty-home cleaning so a space is ready for its next chapter.", items: ["Everything in Deep", "Inside closets and drawers", "Wall spot-cleaning", "Appliance exteriors"] },
] as const;
