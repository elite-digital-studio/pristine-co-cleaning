import { calculateQuote, type ServiceType } from "@/lib/quote";

const startingPrice = (service: ServiceType) =>
  calculateQuote({ bedrooms: 1, bathrooms: 1, service, frequency: "once", extras: [] }).subtotal;

export const SERVICES = [
  {
    id: "standard",
    title: "Standard clean",
    from: startingPrice("standard"),
    desc: "Dusting, vacuuming, mopping, kitchen surfaces and bathrooms refreshed top to bottom.",
    items: [
      "All rooms dusted and vacuumed",
      "Kitchen counters and sink",
      "Bathrooms sanitized",
      "Floors mopped",
    ],
  },
  {
    id: "deep",
    title: "Deep clean",
    from: startingPrice("deep"),
    desc: "A detailed reset for homes that need extra attention, from baseboards to grout lines.",
    items: [
      "Everything in Standard",
      "Baseboards and door frames",
      "Grout and tile detailing",
      "Light fixtures and vents",
    ],
  },
  {
    id: "move",
    title: "Move-out",
    from: startingPrice("move"),
    desc: "Empty-home cleaning so a space is ready for its next chapter.",
    items: [
      "Everything in Deep",
      "Inside closets and drawers",
      "Wall spot-cleaning",
      "Appliance exteriors",
    ],
  },
] as const;
