import { BrainCircuit } from 'lucide-react';
import {
  siApache,
  siDocker,
  siExpo,
  siExpress,
  siFigma,
  siGit,
  siGithub,
  siJavascript,
  siLaravel,
  siMysql,
  siPhp,
  siPostgresql,
  siPytorch,
  siReact,
  siTypescript,
} from 'simple-icons';
import { skillCategories } from '../../shared/portfolio';
import type { IconSource } from '../components/TechLogo';

export type SkillCategory = (typeof skillCategories)[number]['title'];
export type BrainPosition = readonly [number, number, number];

export interface TechSkill {
  name: string;
  category: SkillCategory;
  icon: IconSource;
  color: string;
  description: string;
  position: BrainPosition;
}

export const categoryColors: Record<SkillCategory, string> = {
  Frontend: '#61dafb',
  Mobile: '#a78bfa',
  Backend: '#fb7185',
  Database: '#60a5fa',
  'Server / Environment': '#22d3ee',
  'Version Control': '#fb923c',
  Design: '#f472b6',
  'AI / ML': '#fbbf24',
};

type VisualMeta = Omit<TechSkill, 'name' | 'category'>;

const visualMeta: Record<string, VisualMeta> = {
  'React.js': {
    icon: { kind: 'simple', icon: siReact },
    color: '#61dafb',
    description: 'Component-driven interfaces for the web.',
    position: [-1.7, 0.82, 0.72],
  },
  JavaScript: {
    icon: { kind: 'simple', icon: siJavascript },
    color: '#f7df1e',
    description: 'The language behind interactive web experiences.',
    position: [-0.86, 1.35, 0.58],
  },
  TypeScript: {
    icon: { kind: 'simple', icon: siTypescript },
    color: '#3178c6',
    description: 'Typed JavaScript for maintainable applications.',
    position: [0.08, 1.42, 0.84],
  },
  'React Native': {
    icon: { kind: 'simple', icon: siReact },
    color: '#61dafb',
    description: 'Cross-platform mobile interfaces with React.',
    position: [1.15, 1.18, 0.65],
  },
  Expo: {
    icon: { kind: 'simple', icon: siExpo },
    color: '#c4b5fd',
    description: 'Tooling and services for React Native apps.',
    position: [1.95, 0.52, 0.42],
  },
  PHP: {
    icon: { kind: 'simple', icon: siPhp },
    color: '#777bb4',
    description: 'Server-side development for web applications.',
    position: [-2.02, -0.05, 0.52],
  },
  Laravel: {
    icon: { kind: 'simple', icon: siLaravel },
    color: '#ff2d20',
    description: 'A productive PHP framework for full-stack systems.',
    position: [-1.48, -0.84, 0.78],
  },
  'Express.js': {
    icon: { kind: 'simple', icon: siExpress },
    color: '#a8a29e',
    description: 'Minimal backend services and APIs for Node.js.',
    position: [-0.56, -1.16, 0.76],
  },
  MySQL: {
    icon: { kind: 'simple', icon: siMysql },
    color: '#4479a1',
    description: 'Relational data storage and querying.',
    position: [0.45, -1.18, 0.76],
  },
  PostgreSQL: {
    icon: { kind: 'simple', icon: siPostgresql },
    color: '#4169e1',
    description: 'Reliable, feature-rich relational databases.',
    position: [1.42, -0.82, 0.75],
  },
  Apache: {
    icon: { kind: 'simple', icon: siApache },
    color: '#d22128',
    description: 'Web server configuration and deployment.',
    position: [2.04, -0.12, -0.3],
  },
  Docker: {
    icon: { kind: 'simple', icon: siDocker },
    color: '#2496ed',
    description: 'Repeatable containerized development environments.',
    position: [1.48, 0.92, -0.72],
  },
  Git: {
    icon: { kind: 'simple', icon: siGit },
    color: '#f05032',
    description: 'Distributed source control for project history.',
    position: [0.62, 1.3, -0.82],
  },
  GitHub: {
    icon: { kind: 'simple', icon: siGithub },
    color: '#a8a29e',
    description: 'Collaboration, repositories, and project delivery.',
    position: [-0.4, 1.2, -0.88],
  },
  Figma: {
    icon: { kind: 'simple', icon: siFigma },
    color: '#f24e1e',
    description: 'Interface design, prototyping, and visual systems.',
    position: [-1.48, 0.5, -0.82],
  },
  'AI / ML': {
    icon: { kind: 'lucide', icon: BrainCircuit },
    color: '#fbbf24',
    description: 'Exploring intelligent features and practical automation.',
    position: [-0.72, -0.82, -0.92],
  },
  PyTorch: {
    icon: { kind: 'simple', icon: siPytorch },
    color: '#ee4c2c',
    description: 'Machine-learning experiments and model development.',
    position: [0.48, -0.9, -0.94],
  },
};

export const techSkills: TechSkill[] = skillCategories.flatMap((category) =>
  category.skills.map((name) => ({
    name,
    category: category.title,
    ...visualMeta[name],
  })),
);

export const techCategories = skillCategories.map((category) => category.title);
