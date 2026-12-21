"use client";
import Scatter, { type Subject } from "./Scatter";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useAnimations, useGLTF } from "@react-three/drei";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  Component,
  type ReactNode,
  type ComponentRef,
} from "react";
import { styleAvatar } from "@/lib/game/avatarStyle";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { MotionValue } from "framer-motion";
import { MathUtils, LoopOnce, type Group, type AnimationAction } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import Spaceport from "../game/Spaceport";
function setPlayback(mixer: import("three").AnimationMixer, running:boolean){
  mixer.timeScale=running?1:0;
}
function oneShot(action: AnimationAction) {
  action.clampWhenFinished = true;
  return action.setLoop(LoopOnce, 1);
}
function Explorer({
  wave,
  boost,
  calm,
}: {
  wave: number;
  boost: number;
  calm: boolean;
}) {
  const { scene, animations } = useGLTF("/models/avatar.glb");
  const model = useMemo(() => styleAvatar(clone(scene)), [scene]);
  const { actions, mixer } = useAnimations(animations, model);
  const figure = useRef<Group>(null),
    jets = useRef<Group>(null),
    start = useRef(-4);
  useEffect(() => {
    if (boost) start.current = -1;
  }, [boost]);
  useFrame(({ clock }) => {
    if (!figure.current || !jets.current) return;
    setPlayback(mixer,figure.current.visible);
    if (!figure.current.visible) return;
    const t = clock.elapsedTime;
    if (start.current === -1) start.current = t;
    const lift =
      Math.sin(Math.min(1, (t - start.current) / 1.45) * Math.PI) ** 2;
    figure.current.position.y =
      0.55 + (calm ? 0 : 0.041 * Math.sin(t * 2.55) + 0.67 * lift);
    jets.current.scale.y = 1 + lift * (calm ? 0.2 : 1.42);
  });
  useEffect(() => {
    const idle = actions.Idle,
      hello = actions.Wave;
    if (!idle || !hello) return;
    idle.setEffectiveTimeScale(1).play();
    const finish = () => {
      hello.fadeOut(0.22);
      idle.reset().fadeIn(0.22).play();
    };
    mixer.addEventListener("finished", finish);
    if (wave || !calm) {
      idle.fadeOut(0.2);
      oneShot(hello).reset().fadeIn(0.2).play();
    } else idle.setEffectiveTimeScale(0);
    return () => {
      mixer.removeEventListener("finished", finish);
      mixer.stopAllAction();
    };
  }, [wave, actions, mixer, calm]);
  return (
    <group
      ref={figure}
      name="scatter-Avatar"
      position={[-0.16, 0.55, 0.74]}
      rotation-y={-0.16}
      scale={0.98}
    >
      <primitive object={model} />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.21, 0.01, 0.05]}>
          <mesh>
            <boxGeometry args={[0.37, 0.1, 0.6]} />
            <meshStandardMaterial color="#192334" />
          </mesh>
          <mesh position-y={-0.05}>
            <boxGeometry args={[0.375, 0.042, 0.61]} />
            <meshBasicMaterial color="#78fbff" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <group ref={jets} position-y={-0.07}>
        {[-1, 1].map((side) => (
          <group key={side} position-x={side * 0.21}>
            <mesh position-y={-0.24} rotation-z={Math.PI}>
              <coneGeometry args={[0.13, 0.49, 12]} />
              <meshBasicMaterial
                transparent
                opacity={0.82}
                color="#20d5ff"
                toneMapped={false}
              />
            </mesh>
            <mesh position-y={-0.14} rotation-z={Math.PI}>
              <coneGeometry args={[0.075, 0.3, 10]} />
              <meshBasicMaterial color="#edffff" toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      <pointLight
        position={[0, -0.22, 0.12]}
        color="#39dbff"
        intensity={1}
        distance={1.5}
      />
    </group>
  );
}
class SafeScene extends Component<
  { children: ReactNode; onReady: (value: boolean) => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onReady(false);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function Loaded({ show }: { show: (value: boolean) => void }) {
  useEffect(() => {
    show(true);
  }, [show]);
  return null;
}
function Turntable({travel,calm,paused,children}:{
  travel?:MotionValue<number>;calm:boolean;paused:boolean;children:ReactNode;
}){
  const group=useRef<Group>(null);
  useFrame((_,dt)=>{
    if(!group.current||paused||!travel)return;
    group.current.rotation.y=calm?0:MathUtils.damp(group.current.rotation.y,travel.get()*.88,9,Math.min(.06,dt));
  });
  return <group ref={group}>{children}</group>;
}
export default function AvatarPreview({
  travel,
  subject,
  pulse,
  select,
  night,
  wave,
  boost,
  reset,
  onReady,
  calm,
}: {
  travel?: MotionValue<number>;
  subject: Subject | null;
  pulse: number;
  select: (s: Subject | null) => void;
  night: boolean;
  wave: number;
  boost: number;
  reset: number;
  onReady: (value: boolean) => void;
  calm: boolean;
}) {
  const reduce = useReducedMotion() || calm;
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  useEffect(() => {
    const c = controls.current;
    if (!c || !reset) return;
    c.object.position.set(0.65, 3.58, 8.76);
    c.target.set(0, 1.12, 0);
    c.update();
  }, [reset]);
  return (
    <SafeScene onReady={onReady}>
      <div className="island-render" data-scatter={subject ?? undefined}>
        <Canvas
          camera={{ position: [0.65, 3.58, 8.76], fov: 38 }}
          dpr={[1, 1.65]}
          gl={{ alpha: true, antialias: true }}
        >
          <hemisphereLight
            args={[
              night ? "#90aefa" : "#fff5ec",
              "#ebc6a6",
              night ? 1.5 : 1.87,
            ]}
          />
          <directionalLight
            position={[-4, 6, 4]}
            intensity={night ? 1.5 : 2.35}
            color={night ? "#a9ccff" : "#fff2df"}
          />
          <directionalLight
            position={[4, 4, -3]}
            intensity={2}
            color={night ? "#65eaff" : "#fff3c0"}
          />
          {night && (
            <pointLight
              position={[1, 2.4, -0.6]}
              color="#ff9846"
              intensity={6}
            />
          )}
          <Suspense fallback={null}>
            <Turntable travel={travel} calm={reduce} paused={!!subject}>
            <Spaceport preview />
            <Explorer wave={wave} boost={boost} calm={reduce} />
            <mesh
              rotation-x={-Math.PI / 2}
              scale={[0.72, 0.43, 1]}
              position={[-0.12, 0.062, 0.76]}
            >
              <circleGeometry />
              <meshBasicMaterial color="#30271b" transparent opacity={0.23} />
            </mesh>
            </Turntable>
            <Scatter
              subject={subject}
              pulse={pulse}
              calm={reduce}
              select={select}
            />
            <Loaded show={onReady} />
          </Suspense>
          <OrbitControls
            ref={controls}
            enabled={!subject}
            target={[0, 1.12, 0]}
            enableZoom={false}
            enablePan={false}
            minPolarAngle={0.88}
            maxPolarAngle={1.47}
          />
        </Canvas>
      </div>
    </SafeScene>
  );
}
