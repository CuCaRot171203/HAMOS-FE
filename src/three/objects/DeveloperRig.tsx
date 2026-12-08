import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three'
import type { BufferGeometry, Material } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Theme } from '../../features/theme/useTheme'
import { sceneConfig } from '../config/scene'
import { useRigMotion } from '../hooks/useRigMotion'
import { createCodeTexture } from './codeTextures'

type Point = [number, number, number]
function Segment({
  from,
  to,
  radius,
  geometry,
  material,
}: {
  from: Point
  to: Point
  radius: number
  geometry: BufferGeometry
  material: Material
}) {
  const transform = useMemo(() => {
    const start = new Vector3(...from),
      end = new Vector3(...to)
    const direction = end.clone().sub(start)
    return {
      position: start.add(end).multiplyScalar(0.5),
      quaternion: new Quaternion().setFromUnitVectors(
        new Vector3(0, 1, 0),
        direction.clone().normalize(),
      ),
      length: direction.length(),
    }
  }, [from, to])
  return (
    <mesh
      castShadow
      geometry={geometry}
      material={material}
      position={transform.position}
      quaternion={transform.quaternion}
      scale={[radius, transform.length, radius]}
    />
  )
}
function Keyboard({
  geometry,
  material,
  mobile,
}: {
  geometry: BufferGeometry
  material: Material
  mobile: boolean
}) {
  const keys = useRef<InstancedMesh>(null)
  const columns = mobile ? 9 : 12
  useEffect(() => {
    if (!keys.current) return
    const matrix = new Matrix4()
    for (let row = 0; row < 4; row++)
      for (let column = 0; column < columns; column++) {
        matrix.makeScale(1.4 / columns - 0.022, 0.035, 0.13)
        matrix.setPosition(-0.66 + (column * 1.4) / columns, -0.235, 0.5 + row * 0.16)
        keys.current.setMatrixAt(row * columns + column, matrix)
      }
    keys.current.instanceMatrix.needsUpdate = true
  }, [columns])
  return <instancedMesh ref={keys} args={[geometry, material, columns * 4]} castShadow />
}

export function DeveloperRig({
  theme,
  reduced,
  mobile,
}: {
  theme: Theme
  reduced: boolean
  mobile: boolean
}) {
  const { root, layers } = useRigMotion(reduced, mobile)
  const leftHand = useRef<Group>(null)
  const rightHand = useRef<Group>(null)
  const person = useRef<Group>(null)
  const time = useRef(0)
  const palette = sceneConfig.palettes[theme]
  const geometry = useMemo(
    () => ({
      box: new RoundedBoxGeometry(1, 1, 1, 3, 0.12),
      plane: new PlaneGeometry(1, 1),
      sphere: new SphereGeometry(1, 18, 12),
      cylinder: new CylinderGeometry(1, 1, 1, 12),
      headset: new TorusGeometry(0.36, 0.045, 8, 24, Math.PI),
    }),
    [],
  )
  const resources = useMemo(() => {
    const textures = {
      editor: createCodeTexture(theme, 'editor'),
      terminal: createCodeTexture(theme, 'terminal'),
      modules: createCodeTexture(theme, 'modules'),
    }
    const materials = {
      frame: new MeshPhysicalMaterial({
        color: palette.frame,
        metalness: 0.72,
        roughness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      }),
      desk: new MeshPhysicalMaterial({
        color: palette.matcha,
        metalness: 0.25,
        roughness: 0.21,
        clearcoat: 1,
      }),
      shirt: new MeshStandardMaterial({ color: palette.matcha, roughness: 0.82 }),
      pants: new MeshStandardMaterial({ color: palette.screen, roughness: 0.88 }),
      skin: new MeshStandardMaterial({ color: palette.skin, roughness: 0.62 }),
      hair: new MeshStandardMaterial({ color: palette.hair, roughness: 0.7 }),
      accent: new MeshPhysicalMaterial({
        color: palette.yellow,
        metalness: 0.25,
        roughness: 0.25,
        clearcoat: 1,
      }),
      paper: new MeshStandardMaterial({ color: palette.paper, roughness: 0.4 }),
      editor: new MeshBasicMaterial({ map: textures.editor, toneMapped: false }),
      terminal: new MeshBasicMaterial({ map: textures.terminal, toneMapped: false }),
      modules: new MeshBasicMaterial({ map: textures.modules, toneMapped: false }),
    }
    return { textures, materials }
  }, [theme, palette])
  useEffect(() => () => Object.values(geometry).forEach((item) => item.dispose()), [geometry])
  useEffect(
    () => () => {
      Object.values(resources.textures).forEach((texture) => texture.dispose())
      Object.values(resources.materials).forEach((material) => material.dispose())
    },
    [resources],
  )
  useFrame((_, delta) => {
    if (reduced) return
    time.current += Math.min(delta, 0.08)
    if (leftHand.current) {
      leftHand.current.rotation.x = Math.sin(time.current * 13) * 0.14
      leftHand.current.position.y = 0.04 + Math.sin(time.current * 13) * 0.012
    }
    if (rightHand.current) {
      rightHand.current.rotation.x = Math.sin(time.current * 11 + 1) * 0.14
      rightHand.current.position.y = 0.04 + Math.sin(time.current * 11 + 1) * 0.012
    }
    if (person.current) person.current.rotation.x = 0.018 + Math.sin(time.current * 1.2) * 0.012
  })
  type Finish = 'frame' | 'desk' | 'shirt' | 'pants' | 'skin' | 'hair' | 'accent' | 'paper'
  const box = (position: Point, scale: Point, finish: Finish) => (
    <mesh
      castShadow
      receiveShadow
      geometry={geometry.box}
      material={resources.materials[finish]}
      position={position}
      scale={scale}
    />
  )
  const sphere = (position: Point, scale: Point, finish: Finish) => (
    <mesh
      castShadow
      geometry={geometry.sphere}
      material={resources.materials[finish]}
      position={position}
      scale={scale}
    />
  )
  const limb = (from: Point, to: Point, radius: number, finish: Finish) => (
    <Segment
      from={from}
      to={to}
      radius={radius}
      geometry={geometry.cylinder}
      material={resources.materials[finish]}
    />
  )
  const monitor = (kind: 'editor' | 'terminal' | 'modules', width: number, height: number) => (
    <>
      {box([0, 0, 0], [width + 0.14, height + 0.14, 0.12], 'frame')}
      <mesh
        geometry={geometry.plane}
        material={resources.materials[kind]}
        position={[0, 0, 0.065]}
        scale={[width, height, 1]}
      />
      {box([0, -height / 2 - 0.24, -0.03], [0.09, 0.42, 0.09], 'frame')}
      {box([0, -height / 2 - 0.43, 0.04], [0.55, 0.04, 0.35], 'frame')}
    </>
  )
  return (
    <group ref={root} scale={0.47}>
      <group ref={layers}>
        <group>
          <group position={[0, 0.75, -0.78]}>{monitor('editor', 2.15, 1.45)}</group>
        </group>
        <group>
          <group position={[-1.98, 0.6, -0.33]} rotation={[0, 0.5, 0]}>
            {monitor('terminal', 1.45, 1.2)}
          </group>
        </group>
        <group>
          <group position={[1.98, 0.6, -0.33]} rotation={[0, -0.5, 0]}>
            {monitor('modules', 1.45, 1.2)}
          </group>
        </group>
        <group>
          <group position={[0, 2.04, -0.83]} rotation={[0.08, 0, 0]}>
            {monitor('terminal', 1.85, 0.83)}
          </group>
        </group>
      </group>
      <group>
        {box([0, -0.48, -0.2], [5.65, 0.18, 2.8], 'desk')}
        {box([0, -0.59, -0.2], [5.4, 0.06, 2.55], 'accent')}
        {[-2.35, 2.35].map((x) => (
          <group key={x}>
            {box([x, -1.19, -0.5], [0.13, 1.35, 0.85], 'frame')}
            {box([x, -1.9, -0.2], [0.6, 0.1, 1.45], 'frame')}
          </group>
        ))}
        {box([0, -0.29, 0.74], [1.7, 0.08, 0.77], 'pants')}
        <Keyboard geometry={geometry.box} material={resources.materials.paper} mobile={mobile} />
        {sphere([1.22, -0.28, 0.7], [0.14, 0.055, 0.22], 'accent')}
        {box([-1.68, -0.28, 0.72], [0.33, 0.23, 0.33], 'paper')}
        {box([-1.68, -0.15, 0.72], [0.24, 0.018, 0.24], 'hair')}
        {box([0.85, -0.25, -1.05], [0.45, 0.15, 0.34], 'accent')}
      </group>
      <group ref={person} position={[0, -0.3, 1.67]}>
        {box([0, 0.29, 0], [0.84, 0.88, 0.5], 'shirt')}
        {sphere([0, 0.64, 0.045], [0.41, 0.25, 0.27], 'shirt')}
        {box([0, 0.37, 0.257], [0.08, 0.36, 0.015], 'accent')}
        {sphere([0, 1.12, -0.02], [0.3, 0.37, 0.29], 'skin')}
        {sphere([0, 1.23, 0.085], [0.325, 0.31, 0.285], 'hair')}
        {sphere([0.3, 1.08, -0.02], [0.065, 0.1, 0.055], 'skin')}
        {sphere([-0.3, 1.08, -0.02], [0.065, 0.1, 0.055], 'skin')}
        {sphere([0, 1.12, -0.3], [0.065, 0.08, 0.08], 'skin')}
        {box([0, 1.18, -0.295], [0.49, 0.1, 0.035], 'hair')}
        <mesh
          geometry={geometry.headset}
          material={resources.materials.frame}
          position={[0, 1.14, 0.06]}
        />
        {[-1, 1].map((side) => (
          <group key={side}>
            {box([side * 0.335, 1.07, 0.04], [0.12, 0.22, 0.21], 'hair')}
            {box([side * 0.4, 1.07, 0.04], [0.025, 0.14, 0.12], 'accent')}
          </group>
        ))}
        {limb([-0.41, 0.55, 0], [-0.56, 0.18, -0.4], 0.14, 'shirt')}
        {limb([0.41, 0.55, 0], [0.56, 0.18, -0.4], 0.14, 'shirt')}
        {limb([-0.56, 0.18, -0.4], [-0.28, 0.07, -0.85], 0.105, 'shirt')}
        {limb([0.56, 0.18, -0.4], [0.28, 0.07, -0.85], 0.105, 'shirt')}
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            ref={side === -1 ? leftHand : rightHand}
            position={[side * 0.28, 0.04, -0.94]}
          >
            {sphere([0, 0, 0], [0.115, 0.055, 0.14], 'skin')}
            {Array.from({ length: mobile ? 3 : 4 }, (_, index) => (
              <mesh
                key={index}
                castShadow
                geometry={geometry.box}
                material={resources.materials.skin}
                position={[-0.075 + index * 0.045, -0.015, -0.12]}
                scale={[0.032, 0.035, 0.15]}
              />
            ))}
          </group>
        ))}
      </group>
      <group>
        {box([0, -0.91, 1.68], [0.95, 0.15, 0.85], 'pants')}
        {box([0, -0.55, 2.04], [0.86, 0.87, 0.15], 'hair')}
        {box([0, -0.3, 2.14], [0.55, 0.13, 0.04], 'accent')}
        {limb([0, -1, 1.68], [0, -1.7, 1.68], 0.1, 'frame')}
        {[-1, 1].map((side) => (
          <group key={side}>
            {limb([side * 0.22, -0.75, 1.5], [side * 0.3, -0.93, 0.9], 0.16, 'pants')}
            {limb([side * 0.3, -0.93, 0.9], [side * 0.3, -1.67, 0.82], 0.125, 'pants')}
            {box([side * 0.3, -1.78, 0.64], [0.29, 0.17, 0.5], 'paper')}
          </group>
        ))}
        {[0, 1, 2, 3, 4].map((index) => {
          const angle = (index * Math.PI * 2) / 5
          const point: Point = [Math.sin(angle) * 0.65, -1.85, 1.68 + Math.cos(angle) * 0.65]
          return (
            <group key={index}>
              {limb([0, -1.71, 1.68], point, 0.055, 'frame')}
              {sphere([point[0], -1.91, point[2]], [0.09, 0.09, 0.09], 'hair')}
            </group>
          )
        })}
      </group>
      {!mobile && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.03, 0.3]} receiveShadow>
          <planeGeometry args={[8, 7]} />
          <shadowMaterial transparent opacity={0.2} />
        </mesh>
      )}
    </group>
  )
}
