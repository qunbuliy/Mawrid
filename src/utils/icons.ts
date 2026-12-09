import {
  BookOpen,
  Briefcase,
  Car,
  Compass,
  Cpu,
  Globe,
  GraduationCap,
  Newspaper,
  Scale,
  Shield,
  Shirt,
  Stethoscope,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  newspaper: Newspaper,
  cpu: Cpu,
  stethoscope: Stethoscope,
  scale: Scale,
  briefcase: Briefcase,
  'graduation-cap': GraduationCap,
  globe: Globe,
  'book-open': BookOpen,
  compass: Compass,
  users: Users,
  car: Car,
  zap: Zap,
  shirt: Shirt,
  trophy: Trophy,
  shield: Shield,
};

export function getDisciplineIcon(iconName?: string): LucideIcon {
  if (!iconName) return BookOpen;
  return ICON_MAP[iconName.toLowerCase()] || BookOpen;
}
