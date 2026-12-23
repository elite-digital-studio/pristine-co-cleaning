import standardPhoto from '@/assets/standard-clean.webp';
import commercialPhoto from '@/assets/commercial-clean.webp';
import movePhoto from '@/assets/move-out.webp';
import deepPhoto from '@/assets/deep-clean.webp';
import { serviceMultipliers, type Service } from './quote';

export type ServiceMeta = {
  id: Service;
  number: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  from: number;
  multiplier: number;
  photo: string;
  alt: string;
  cardCopy: string;
  intro: string;
  details: string[];
};

export const serviceOrder: Service[] = ['standard', 'commercial', 'move-out', 'deep'];

export const servicesCatalog: Record<Service, ServiceMeta> = {
  standard: {
    ...serviceMultipliers.standard,
    id: 'standard',
    number: '01',
    title: 'Residential Cleaning',
    shortTitle: 'Residential',
    subtitle: 'for everyday calm.',
    photo: standardPhoto,
    alt: 'Sunlit residential kitchen with a clear stone island and warm wood cabinetry',
    cardCopy: 'A fresh, comfortable home without the hassle.',
    intro: 'A considered reset for the rooms you use every day.',
    details: [
      'Dust and vacuum all living areas and bedrooms',
      'Kitchen counters, sink, stovetop, and cabinet fronts wiped',
      'Bathrooms sanitized from fixtures to mirrors',
      'Hard floors vacuumed and damp-mopped',
    ],
  },
  commercial: {
    ...serviceMultipliers.commercial,
    id: 'commercial',
    number: '02',
    title: 'Commercial Cleaning',
    shortTitle: 'Commercial',
    subtitle: 'built for focused workdays.',
    photo: commercialPhoto,
    alt: 'Spotless modern commercial office and executive boardroom with polished floors',
    cardCopy: 'A clean, healthy workplace for your team and clients.',
    intro: 'An illustrative care plan for offices, studios, and client-facing workspaces.',
    details: [
      'Reception, desks, meeting tables, and shared surfaces sanitized',
      'Breakrooms, sinks, and appliance exteriors reset',
      'Restrooms cleaned, restocked (concept), and deodorized',
      'High-traffic glass entries and floors detailed',
    ],
  },
  'move-out': {
    ...serviceMultipliers['move-out'],
    id: 'move-out',
    number: '03',
    title: 'Move-In / Move-Out',
    shortTitle: 'Move-In / Out',
    subtitle: 'ready for what’s next.',
    photo: movePhoto,
    alt: 'Empty bright room with sunlit windows and pale wood floors ready for handover',
    cardCopy: 'Detailed cleaning for a smooth and stress-free transition.',
    intro: 'A room-by-room clean for an empty Edmonton home between chapters.',
    details: [
      'Full Deep Cleaning checklist across every empty room',
      'Inside closets, shelving, and empty kitchen/bath drawers',
      'Wall spot-cleaning, switches, and high-touch trim',
      'Appliance exteriors and interior sill detailing',
    ],
  },
  deep: {
    ...serviceMultipliers.deep,
    id: 'deep',
    number: '04',
    title: 'Deep Cleaning',
    shortTitle: 'Deep Clean',
    subtitle: 'down to the details.',
    photo: deepPhoto,
    alt: 'Bright tiled luxury bathroom with glass shower and freshly detailed stone vanity',
    cardCopy: 'A top-to-bottom clean that brings new life to your space.',
    intro: 'A more detailed pass for the corners and surfaces that need extra attention.',
    details: [
      'Full Residential checklist across all rooms and bathrooms',
      'Baseboards, door frames, and window ledges hand-wiped',
      'Shower grout, tile edges, and fixture buildup detailed',
      'Light fixtures, vents, and high-reach dusting',
    ],
  },
};

export type BusinessHour = {
  day: string;
  open: string;
  close: string;
  enabled: boolean;
};

/**
 * Shared simulated operating-hours foundation for Phase 03 booking slots
 * and Phase 04 owner dashboard controls. Purely fictional demo data.
 */
export const defaultDemoHours: BusinessHour[] = [
  { day: 'Mon', open: '8:00 AM', close: '6:00 PM', enabled: true },
  { day: 'Tue', open: '8:00 AM', close: '6:00 PM', enabled: true },
  { day: 'Wed', open: '8:00 AM', close: '6:00 PM', enabled: true },
  { day: 'Thu', open: '8:00 AM', close: '6:00 PM', enabled: true },
  { day: 'Fri', open: '8:00 AM', close: '6:00 PM', enabled: true },
  { day: 'Sat', open: '9:00 AM', close: '4:00 PM', enabled: true },
  { day: 'Sun', open: 'Closed', close: 'Closed', enabled: false },
];

export const edmontonAreas = [
  { label: 'Edmonton · T5 / T6', prefix: 'T5/T6' },
  { label: 'Sherwood Park · T8A–T8C', prefix: 'T8A' },
  { label: 'St. Albert · T8N', prefix: 'T8N' },
];
