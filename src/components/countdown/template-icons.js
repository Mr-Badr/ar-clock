import {
  Baby,
  BookOpenCheck,
  Cake,
  GraduationCap,
  Heart,
  HeartHandshake,
  MoonStar,
  Plane,
  PlaneLanding,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

/** Template key → lucide icon. One icon family sitewide on this tool; no emoji. */
export const TEMPLATE_ICONS = {
  wedding: HeartHandshake,
  exam: BookOpenCheck,
  graduation: GraduationCap,
  travel: Plane,
  homecoming: PlaneLanding,
  birthday: Cake,
  anniversary: Heart,
  baby: Baby,
  umrah: MoonStar,
  service: ShieldCheck,
  launch: Rocket,
};

export function getTemplateIcon(key) {
  return TEMPLATE_ICONS[key] || Sparkles;
}
