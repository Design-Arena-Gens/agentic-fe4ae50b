'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sky, Cloud } from '@react-three/drei'
import { useRef, useMemo, useEffect } from 'react'
import * as THREE from 'three'

// Army of warriors represented by instanced meshes
function Army({ side, count = 5000 }: { side: 'left' | 'right', count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const chargeProgress = useRef(0)

  const dummy = useMemo(() => new THREE.Object3D(), [])

  const warriors = useMemo(() => {
    const positions: Array<[number, number, number]> = []
    const xStart = side === 'left' ? -150 : 150
    const xRange = 60
    const zRange = 80

    for (let i = 0; i < count; i++) {
      const x = xStart + (Math.random() - 0.5) * xRange
      const z = (Math.random() - 0.5) * zRange
      const y = 0
      positions.push([x, y, z])
    }
    return positions
  }, [count, side])

  const color = side === 'left' ? new THREE.Color('#8B4513') : new THREE.Color('#2F4F4F')

  useFrame((state) => {
    if (!meshRef.current) return

    // Charge animation
    chargeProgress.current = Math.min(chargeProgress.current + 0.008, 1)
    const time = state.clock.elapsedTime

    warriors.forEach(([startX, startY, startZ], i) => {
      const speed = 0.8 + Math.random() * 0.4
      const xDirection = side === 'left' ? 1 : -1

      // Charge forward
      const x = startX + xDirection * chargeProgress.current * 120 * speed
      const z = startZ + Math.sin(time * 2 + i * 0.1) * 0.5
      const y = Math.abs(Math.sin(time * 8 + i * 0.2)) * 0.3

      dummy.position.set(x, y, z)
      dummy.rotation.y = xDirection > 0 ? Math.PI * 0.5 : -Math.PI * 0.5
      dummy.rotation.x = Math.sin(time * 8 + i * 0.2) * 0.2
      dummy.scale.setScalar(0.8 + Math.random() * 0.4)
      dummy.updateMatrix()

      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })

    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      <capsuleGeometry args={[0.3, 1.5, 4, 8]} />
      <meshStandardMaterial
        color={color}
        roughness={0.8}
        metalness={0.2}
      />
    </instancedMesh>
  )
}

// Banners and flags
function Banners({ side }: { side: 'left' | 'right' }) {
  const groupRef = useRef<THREE.Group>(null)
  const count = 50

  useFrame((state) => {
    if (!groupRef.current) return
    const time = state.clock.elapsedTime

    groupRef.current.children.forEach((banner, i) => {
      const waveSpeed = 3 + i * 0.1
      const waveHeight = 0.3
      banner.position.y = 3 + Math.sin(time * waveSpeed + i) * waveHeight
      banner.rotation.z = Math.sin(time * waveSpeed + i * 0.5) * 0.3
    })
  })

  const xStart = side === 'left' ? -150 : 150
  const color = side === 'left' ? '#8B0000' : '#000080'

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }).map((_, i) => {
        const x = xStart + (Math.random() - 0.5) * 60
        const z = (Math.random() - 0.5) * 80

        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 2, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 4]} />
              <meshStandardMaterial color="#4A4A4A" />
            </mesh>
            <mesh position={[0.5, 3.5, 0]} castShadow>
              <planeGeometry args={[1, 1.5]} />
              <meshStandardMaterial color={color} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

// Dust particles
function DustParticles() {
  const particlesRef = useRef<THREE.Points>(null)

  const particles = useMemo(() => {
    const count = 8000
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 400
      positions[i * 3 + 1] = Math.random() * 5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200

      velocities[i * 3] = (Math.random() - 0.5) * 0.2
      velocities[i * 3 + 1] = Math.random() * 0.5
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.2
    }

    return { positions, velocities }
  }, [])

  useFrame(() => {
    if (!particlesRef.current) return

    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array

    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += particles.velocities[i]
      positions[i + 1] += particles.velocities[i + 1]
      positions[i + 2] += particles.velocities[i + 2]

      // Reset particles
      if (positions[i + 1] > 15) {
        positions[i] = (Math.random() - 0.5) * 400
        positions[i + 1] = 0
        positions[i + 2] = (Math.random() - 0.5) * 200
      }
    }

    particlesRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.positions.length / 3}
          array={particles.positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.8}
        color="#D2B48C"
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

// Fire explosions
function Explosions() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!groupRef.current) return
    const time = state.clock.elapsedTime

    groupRef.current.children.forEach((explosion, i) => {
      const scale = 1 + Math.sin(time * 3 + i * 2) * 0.5
      explosion.scale.setScalar(Math.max(0, scale))

      const light = explosion.children[0] as THREE.PointLight
      if (light.isLight) {
        light.intensity = Math.max(0, Math.sin(time * 3 + i * 2) * 30)
      }
    })
  })

  const explosionPositions = useMemo(() => {
    return Array.from({ length: 15 }, () => ({
      x: (Math.random() - 0.5) * 300,
      z: (Math.random() - 0.5) * 150,
      delay: Math.random() * 2
    }))
  }, [])

  return (
    <group ref={groupRef}>
      {explosionPositions.map((pos, i) => (
        <group key={i} position={[pos.x, 2, pos.z]}>
          <pointLight color="#FF4500" intensity={30} distance={50} />
          <mesh>
            <sphereGeometry args={[2, 16, 16]} />
            <meshBasicMaterial color="#FF6347" transparent opacity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// Ground terrain
function Terrain() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[500, 300, 100, 100]} />
        <meshStandardMaterial
          color="#8B7355"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>
    </>
  )
}

// Camera controller for cinematic movement
function CameraController() {
  useFrame((state) => {
    const time = state.clock.elapsedTime * 0.3

    state.camera.position.x = Math.sin(time) * 80
    state.camera.position.z = 100 + Math.cos(time) * 50
    state.camera.position.y = 30 + Math.sin(time * 0.5) * 10

    state.camera.lookAt(0, 5, 0)
  })

  return null
}

export default function Battlefield() {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 30, 120], fov: 75 }}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={['#1a1410']} />
      <fog attach="fog" args={['#3d3226', 50, 300]} />

      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[50, 50, 50]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-150}
        shadow-camera-right={150}
        shadow-camera-top={150}
        shadow-camera-bottom={-150}
        color="#FFD700"
      />
      <directionalLight position={[-50, 30, -50]} intensity={0.5} color="#FF6347" />
      <pointLight position={[0, 20, 0]} intensity={2} color="#FFA500" />

      {/* Sky */}
      <Sky
        sunPosition={[100, 20, 100]}
        inclination={0.6}
        azimuth={0.25}
        turbidity={10}
        rayleigh={2}
      />

      {/* Scene elements */}
      <Terrain />
      <Army side="left" count={5000} />
      <Army side="right" count={5000} />
      <Banners side="left" />
      <Banners side="right" />
      <DustParticles />
      <Explosions />

      {/* Camera */}
      <CameraController />
      <OrbitControls
        enablePan={false}
        minDistance={50}
        maxDistance={200}
        maxPolarAngle={Math.PI / 2.2}
      />
    </Canvas>
  )
}
