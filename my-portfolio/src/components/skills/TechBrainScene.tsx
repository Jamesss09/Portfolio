import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import TechLogo from '../TechLogo';
import {
  techCategories,
  techSkills,
  type SkillCategory,
  type TechSkill,
} from '../../data/techStack';

interface TechBrainSceneProps {
  activeCategory: SkillCategory | 'All';
  selectedSkill: TechSkill;
  onSelect: (skill: TechSkill) => void;
  reducedMotion: boolean;
  isMinimalist: boolean;
  active: boolean;
}

interface Palette {
  neuralNode: string;
  neuralLine: string;
  skillNode: string;
  activeNode: string;
  ambient: string;
}

const TECH_NODE_SPREAD = 1.07;

function spreadTechPosition(position: TechSkill['position']): [number, number, number] {
  return [
    position[0] * TECH_NODE_SPREAD,
    position[1] * TECH_NODE_SPREAD,
    position[2] * 1.03,
  ];
}

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function isInsideBrain(x: number, y: number, z: number) {
  const left = ((x + 0.72) / 1.85) ** 2 + ((y - 0.05) / 1.58) ** 2 + (z / 1.2) ** 2;
  const right = ((x - 0.72) / 1.85) ** 2 + ((y - 0.05) / 1.58) ** 2 + (z / 1.2) ** 2;
  const lowerTaper = y > -1.38 + Math.abs(x) * 0.12;
  const centerFissure = Math.abs(x) > 0.09 || y < -0.58 || Math.abs(z) > 0.86;
  return Math.min(left, right) < 1 && lowerTaper && centerFissure;
}

function createBrainNetwork(count: number) {
  const random = seededRandom(90210);
  const points: THREE.Vector3[] = [];
  let attempts = 0;

  while (points.length < count && attempts < count * 80) {
    attempts += 1;
    const x = (random() * 2 - 1) * 2.5;
    const y = (random() * 2 - 1) * 1.65;
    const z = (random() * 2 - 1) * 1.22;
    if (!isInsideBrain(x, y, z)) continue;

    // Bias the cloud toward the outer volume so the silhouette stays readable.
    const radial = Math.sqrt((x / 2.45) ** 2 + (y / 1.62) ** 2 + (z / 1.2) ** 2);
    if (radial < 0.42 && random() > 0.35) continue;
    points.push(new THREE.Vector3(x, y, z));
  }

  const edges: number[] = [];
  const degree = new Array(points.length).fill(0) as number[];
  const candidates: { a: number; b: number; distance: number }[] = [];

  for (let a = 0; a < points.length; a += 1) {
    for (let b = a + 1; b < points.length; b += 1) {
      const distance = points[a].distanceTo(points[b]);
      if (distance < 0.73) candidates.push({ a, b, distance });
    }
  }

  candidates.sort((first, second) => first.distance - second.distance);
  for (const edge of candidates) {
    if (degree[edge.a] >= 3 || degree[edge.b] >= 3) continue;
    edges.push(...points[edge.a].toArray(), ...points[edge.b].toArray());
    degree[edge.a] += 1;
    degree[edge.b] += 1;
  }

  return {
    pointPositions: new Float32Array(points.flatMap((point) => point.toArray())),
    edgePositions: new Float32Array(edges),
  };
}

function createCategoryConnections(category: SkillCategory) {
  const skills = techSkills.filter((skill) => skill.category === category);
  if (skills.length < 2) return new Float32Array();
  const positions: number[] = [];
  for (let index = 0; index < skills.length - 1; index += 1) {
    positions.push(
      ...spreadTechPosition(skills[index].position),
      ...spreadTechPosition(skills[index + 1].position),
    );
  }
  return new Float32Array(positions);
}

function NeuralNetwork({ palette, count }: { palette: Palette; count: number }) {
  const network = useMemo(() => createBrainNetwork(count), [count]);

  return (
    <>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[network.pointPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={palette.neuralNode}
          size={0.055}
          sizeAttenuation
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[network.edgePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={palette.neuralLine} transparent opacity={0.24} depthWrite={false} />
      </lineSegments>
    </>
  );
}

function CategoryConnections({
  activeCategory,
  palette,
}: {
  activeCategory: SkillCategory | 'All';
  palette: Palette;
}) {
  return techCategories.map((category) => {
    const positions = createCategoryConnections(category);
    if (positions.length === 0) return null;
    const active = activeCategory === 'All' || activeCategory === category;
    return (
      <lineSegments key={category}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color={activeCategory === category ? palette.activeNode : palette.neuralLine}
          transparent
          opacity={active ? (activeCategory === category ? 0.72 : 0.16) : 0.025}
          depthWrite={false}
        />
      </lineSegments>
    );
  });
}

function TechNode({
  skill,
  selected,
  hovered,
  muted,
  reducedMotion,
  palette,
  onSelect,
  onHoverChange,
}: {
  skill: TechSkill;
  selected: boolean;
  hovered: boolean;
  muted: boolean;
  reducedMotion: boolean;
  palette: Palette;
  onSelect: (skill: TechSkill) => void;
  onHoverChange: (skillName: string | null) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const pulse = selected && !reducedMotion ? 1 + Math.sin(clock.elapsedTime * 3.2) * 0.1 : 1;
    meshRef.current.scale.setScalar(pulse);
  });

  const visible = !muted;
  const emphasized = selected || hovered;
  return (
    <group position={spreadTechPosition(skill.position)}>
      <mesh
        ref={meshRef}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(skill);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          onHoverChange(skill.name);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHoverChange(null);
          document.body.style.cursor = '';
        }}
      >
        <sphereGeometry args={[selected ? 0.205 : hovered ? 0.18 : 0.14, 20, 20]} />
        <meshStandardMaterial
          color={emphasized ? palette.activeNode : palette.skillNode}
          emissive={emphasized ? palette.activeNode : palette.skillNode}
          emissiveIntensity={selected ? 1.8 : hovered ? 1.25 : visible ? 0.22 : 0.02}
          transparent
          opacity={visible ? (emphasized ? 1 : 0.78) : 0.1}
          roughness={0.55}
          metalness={0.05}
          toneMapped={false}
        />
      </mesh>

      <Html
        center
        distanceFactor={8.5}
        style={{ pointerEvents: 'none' }}
        zIndexRange={selected ? [100, 99] : hovered ? [90, 89] : [5, 1]}
      >
        <div
          aria-hidden="true"
          data-tech-node={skill.name}
          className={`relative grid place-items-center rounded-full border backdrop-blur transition-all duration-200 ${
            emphasized
              ? 'size-10 border-primary-light bg-bg-card/95 shadow-lg shadow-primary/30 sm:size-11'
              : visible
                ? 'size-7 border-border/70 bg-bg-card/80 opacity-85'
                : 'size-6 scale-75 border-transparent bg-bg-card/60 opacity-20'
          }`}
        >
          <TechLogo source={skill.icon} size={emphasized ? 18 : 13} />
          {emphasized && visible && (
            <span className="absolute left-1/2 top-full z-20 mt-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-bg-card px-2.5 py-1.5 text-[11px] font-semibold text-text-primary shadow-xl sm:block">
              {skill.name}
            </span>
          )}
        </div>
      </Html>
    </group>
  );
}

function Brain({
  activeCategory,
  selectedSkill,
  onSelect,
  reducedMotion,
  active,
  palette,
}: Omit<TechBrainSceneProps, 'isMinimalist'> & { palette: Palette }) {
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredSkillName, setHoveredSkillName] = useState<string | null>(null);
  const { size } = useThree();
  const mobile = size.width < 640;
  const networkNodeCount = mobile ? 125 : 190;

  useFrame((_state, delta) => {
    if (!groupRef.current || reducedMotion || !active || hoveredSkillName !== null) return;
    groupRef.current.rotation.y += delta * 0.035;
  });

  return (
    <group
      ref={groupRef}
      position={mobile ? [0, 0.08, 0] : [0, 0, 0]}
      rotation={[0.02, -0.18, -0.025]}
      scale={mobile ? 0.74 : 1.2}
    >
      <NeuralNetwork palette={palette} count={networkNodeCount} />
      <CategoryConnections activeCategory={activeCategory} palette={palette} />
      {/* Drei's DOM overlay portal is primed before the mapped labels. Without
          this inert first mount, React 19 can drop the first mapped <Html>
          portal while its shared target is being created. */}
      <Html position={[0, 0, 0]} style={{ display: 'none' }}>
        <span aria-hidden="true" />
      </Html>
      {techSkills.map((skill) => (
        <TechNode
          key={skill.name}
          skill={skill}
          selected={selectedSkill.name === skill.name}
          hovered={hoveredSkillName === skill.name}
          muted={activeCategory !== 'All' && activeCategory !== skill.category}
          reducedMotion={reducedMotion}
          palette={palette}
          onSelect={onSelect}
          onHoverChange={(skillName) => {
            setHoveredSkillName((current) =>
              skillName === null && current !== skill.name ? current : skillName,
            );
          }}
        />
      ))}
    </group>
  );
}

const TechBrainScene = ({
  activeCategory,
  selectedSkill,
  onSelect,
  reducedMotion,
  isMinimalist,
  active,
}: TechBrainSceneProps) => {
  const palette: Palette = isMinimalist
    ? {
        neuralNode: '#57534e',
        neuralLine: '#a8a29e',
        skillNode: '#78716c',
        activeNode: '#7c3aed',
        ambient: '#fafaf9',
      }
    : {
        neuralNode: '#9b8fa8',
        neuralLine: '#65566f',
        skillNode: '#756a80',
        activeNode: '#a78bfa',
        ambient: '#21102e',
      };

  return (
    <Canvas
      aria-hidden="true"
      camera={{ position: [0, 0.05, 7], fov: 42, near: 0.1, far: 30 }}
      dpr={[1, 1.5]}
      frameloop={reducedMotion || !active ? 'demand' : 'always'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={isMinimalist ? 1.6 : 0.85} color={palette.ambient} />
      <pointLight position={[3, 4, 5]} intensity={18} color="#a78bfa" distance={12} />
      <pointLight position={[-4, -2, 3]} intensity={10} color="#c4a76a" distance={10} />
      <Brain
        activeCategory={activeCategory}
        selectedSkill={selectedSkill}
        onSelect={onSelect}
        reducedMotion={reducedMotion}
        active={active}
        palette={palette}
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.65}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.72}
      />
    </Canvas>
  );
};

export default TechBrainScene;
