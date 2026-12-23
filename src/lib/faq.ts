import { defaultPricingSettings, frequencyOptions, wholeDollar, type PricingSettings } from './quote';

/**
 * Service questions for the fictional concept. Every amount is read from the
 * shared pricing settings so the answers can never drift from the calculator.
 */
export function serviceFaqs(pricing: PricingSettings = defaultPricingSettings): [string, string][] {
  const discounts = frequencyOptions
    .filter((f) => f.discount > 0)
    .map((f) => `${Math.round(f.discount * 100)}% for ${f.label.toLowerCase()}`)
    .join(', ');
  return [
    [
      'How is my price worked out?',
      `A Residential clean starts at ${wholeDollar(pricing.serviceBases.standard)} for one bedroom and one bathroom, then adds ${wholeDollar(pricing.extraBed)} per extra bedroom and ${wholeDollar(pricing.extraBath)} per extra bathroom. Deeper services scale up from there, add-ons are listed individually, and recurring plans take ${discounts} off the cleaning portion. 5% GST is itemized before you book. All amounts are illustrative demo rates in CAD.`,
    ],
    [
      'Do I need to provide supplies or equipment?',
      'No. In this concept the team arrives with their own equipment and eco-minded products, with fragrance-free options on request. No products or real cleaning services are offered by this demo.',
    ],
    [
      'Are pets okay?',
      'Yes, pets are welcome. The concept asks you to mention them before the visit so the team can plan around them and keep doors and gates closed. Pet-waste cleanup is not part of a visit.',
    ],
    [
      'Do I need to be home? How do keys and access work?',
      'You don’t need to be home. In this concept you would share entry instructions, such as a lockbox, door code or concierge, before the visit, and the team locks up when they leave. This demo never asks for or stores access details.',
    ],
    [
      'What if I need to cancel or reschedule?',
      'Recurring plans can be cancelled anytime. For a single visit, the sample policy allows free changes up to 24 hours before the appointment. Because this is a demo, nothing is ever booked or charged.',
    ],
  ];
}
