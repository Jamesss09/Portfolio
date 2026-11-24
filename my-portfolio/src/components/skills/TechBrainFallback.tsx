import { BrainCircuit } from 'lucide-react';
import TechLogo from '../TechLogo';
import { techSkills } from '../../data/techStack';

const TechBrainFallback = () => (
  <div className="relative grid min-h-[390px] place-items-center overflow-hidden bg-bg-primary/30 px-5 py-10 sm:min-h-[480px]">
    <div
      aria-hidden="true"
      className="absolute h-72 w-[21rem] max-w-[82%] rounded-[48%_52%_46%_54%/56%_51%_49%_44%] border border-primary/30 bg-primary/5 shadow-[0_0_80px_rgba(139,92,246,0.18)]"
    />
    <div className="relative z-10 max-w-sm text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full border border-primary/40 bg-bg-card text-primary-light">
        <BrainCircuit size={27} aria-hidden="true" />
      </span>
      <p className="mt-4 font-display text-2xl text-text-primary">Tech network</p>
      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
        The interactive 3D view is unavailable on this device. Explore every technology using the controls beside it.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2" aria-hidden="true">
        {techSkills.slice(0, 8).map((skill) => (
          <span key={skill.name} className="rounded-full border border-border bg-bg-card p-1.5">
            <TechLogo source={skill.icon} size={13} />
          </span>
        ))}
      </div>
    </div>
  </div>
);

export default TechBrainFallback;
