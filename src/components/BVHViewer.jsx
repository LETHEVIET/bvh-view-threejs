import React, { useRef, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Skeleton component that renders bones and joints
 */
function Skeleton({ bvhData, currentFrame }) {
  const groupRef = useRef();

  // Calculate bone positions for current frame
  const bonePositions = useMemo(() => {
    if (!bvhData || currentFrame < 0) return [];

    const positions = [];
    const jointWorldPositions = [];

    // Calculate world positions for all joints using forward kinematics
    const calculateWorldPosition = (jointIndex, parentTransform) => {
      const joint = bvhData.joints[jointIndex];
      const frameData = bvhData.frameData[Math.floor(currentFrame)] || [];

      // Local transform
      const position = new THREE.Vector3(...joint.offset);
      const rotation = new THREE.Euler(0, 0, 0, 'XYZ');

      // Apply channel data
      for (let i = 0; i < joint.channels.length; i++) {
        const channelName = joint.channels[i];
        const value = frameData[joint.channelOffset + i] || 0;

        if (channelName === 'Xposition') position.x += value;
        else if (channelName === 'Yposition') position.y += value;
        else if (channelName === 'Zposition') position.z += value;
        else if (channelName === 'Xrotation') rotation.x = THREE.MathUtils.degToRad(value);
        else if (channelName === 'Yrotation') rotation.y = THREE.MathUtils.degToRad(value);
        else if (channelName === 'Zrotation') rotation.z = THREE.MathUtils.degToRad(value);
      }

      // Create local transform matrix
      const localMatrix = new THREE.Matrix4();
      localMatrix.makeRotationFromEuler(rotation);
      localMatrix.setPosition(position);

      // Combine with parent transform
      const worldMatrix = parentTransform ? parentTransform.clone().multiply(localMatrix) : localMatrix;
      const worldPosition = new THREE.Vector3().setFromMatrixPosition(worldMatrix);

      jointWorldPositions[jointIndex] = worldPosition;

      // Recursively process children
      for (const childIndex of joint.children) {
        calculateWorldPosition(childIndex, worldMatrix);
      }

      return worldPosition;
    };

    // Start from root (index 0)
    calculateWorldPosition(0, null);

    // Create bones between joints
    for (let i = 0; i < bvhData.joints.length; i++) {
      const joint = bvhData.joints[i];
      if (joint.parent !== null) {
        const startPos = jointWorldPositions[joint.parent];
        const endPos = jointWorldPositions[i];

        if (startPos && endPos) {
          positions.push({
            start: startPos,
            end: endPos,
            isEndSite: joint.type === 'End Site'
          });
        }
      }
    }

    return { positions, jointWorldPositions };
  }, [bvhData, currentFrame]);

  if (!bvhData || !bonePositions.positions) return null;

  return (
    <group ref={groupRef}>
      {/* Render bones */}
      {bonePositions.positions.map((bone, index) => {
        const direction = new THREE.Vector3().subVectors(bone.end, bone.start);
        const length = direction.length();
        const orientation = new THREE.Matrix4();
        orientation.lookAt(bone.start, bone.end, new THREE.Object3D().up);
        orientation.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));

        const position = new THREE.Vector3().addVectors(bone.start, bone.end).multiplyScalar(0.5);
        const quaternion = new THREE.Quaternion().setFromRotationMatrix(orientation);

        return (
          <group key={index}>
            {/* Bone cylinder */}
            <mesh position={position} quaternion={quaternion}>
              <cylinderGeometry args={[bone.isEndSite ? 0.5 : 1, bone.isEndSite ? 0.5 : 1, length, 8]} />
              <meshStandardMaterial color={bone.isEndSite ? "#44aa44" : "#4488ff"} />
            </mesh>
            {/* Joint sphere at start */}
            <mesh position={bone.start}>
              <sphereGeometry args={[1.5, 16, 16]} />
              <meshStandardMaterial color="#ff8844" />
            </mesh>
          </group>
        );
      })}

      {/* End joint spheres */}
      {bonePositions.jointWorldPositions.map((pos, index) => {
        const joint = bvhData.joints[index];
        if (joint.children.length === 0 || joint.type === 'End Site') {
          return (
            <mesh key={`end-${index}`} position={pos}>
              <sphereGeometry args={[1.5, 16, 16]} />
              <meshStandardMaterial color="#ff4444" />
            </mesh>
          );
        }
        return null;
      })}
    </group>
  );
}

/**
 * Main BVH Viewer Component
 */
export default function BVHViewer({ bvhData, isPlaying, playbackSpeed, onFrameChange }) {
  const frameRef = useRef(0);

  useFrame((state, delta) => {
    if (isPlaying && bvhData) {
      const frameIncrement = (delta / bvhData.frameTime) * playbackSpeed;
      frameRef.current += frameIncrement;

      if (frameRef.current >= bvhData.frames) {
        frameRef.current = 0; // Loop animation
      }

      if (onFrameChange) {
        onFrameChange(frameRef.current);
      }
    }
  });

  useEffect(() => {
    frameRef.current = 0;
  }, [bvhData]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <directionalLight position={[-10, -10, -5]} intensity={0.3} />

      {bvhData && <Skeleton bvhData={bvhData} currentFrame={frameRef.current} />}

      <Grid
        args={[100, 100]}
        cellSize={10}
        cellThickness={0.5}
        cellColor="#888888"
        sectionSize={50}
        sectionThickness={1}
        sectionColor="#444444"
        fadeDistance={200}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid
      />

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.05}
        minDistance={10}
        maxDistance={500}
      />
    </>
  );
}

/**
 * Canvas wrapper component
 */
export function BVHViewerCanvas({ bvhData, isPlaying, playbackSpeed, onFrameChange }) {
  return (
    <Canvas
      camera={{ position: [100, 100, 100], fov: 50 }}
      style={{ width: '100%', height: '100%', background: '#000000' }}
    >
      <BVHViewer
        bvhData={bvhData}
        isPlaying={isPlaying}
        playbackSpeed={playbackSpeed}
        onFrameChange={onFrameChange}
      />
    </Canvas>
  );
}
