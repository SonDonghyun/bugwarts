import React, { useState, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useProgress, Html } from '@react-three/drei';
import { MTLLoader, OBJLoader } from 'three-stdlib';
import { Suspense } from 'react';

import blueMap from '../models/emissiveMap1_blue.png';
import greenMap from '../models/emissiveMap1_green.png';
import orangeMap from '../models/emissiveMap1_orange.png';

const textureLoader = new THREE.TextureLoader();
const emissiveMaps = {
  blue: textureLoader.load(blueMap),
  green: textureLoader.load(greenMap),
  orange: textureLoader.load(orangeMap),
};

function Model({ mtlFile, objFile }) {
  const [obj, setObj] = useState(null);

  useEffect(() => {
    // import된 mtlFile, objFile은 URL로 변환
    const mtlLoader = new MTLLoader();
    mtlLoader.load(mtlFile, (materials) => {
      materials.preload();

      // emissiveMap 적용
      Object.values(materials.materials).forEach((mat) => {
        mat.emissive = new THREE.Color(0xffffff);
        mat.emissiveIntensity = 1;

        if (mtlFile.includes('blue')) mat.emissiveMap = emissiveMaps.blue;
        else if (mtlFile.includes('green'))
          mat.emissiveMap = emissiveMaps.green;
        else if (mtlFile.includes('orange'))
          mat.emissiveMap = emissiveMaps.orange;

        mat.needsUpdate = true;
      });

      const objLoader = new OBJLoader();
      objLoader.setMaterials(materials);

      objLoader.load(
        objFile, // import로 가져온 objFile URL
        (object) => setObj(object),
        undefined,
        (err) => console.error('OBJ 로드 실패:', err),
      );
    });
  }, [mtlFile, objFile]);

  if (!obj) return null;
  return <primitive object={obj} scale={0.5} position={[0, -45, 0]} />;
}

function Loader() {
  const { progress } = useProgress();
  return <Html center>{progress.toFixed(0)} % loaded</Html>;
}

export default function ModelViewer({ mtlFile, objFile }) {
  return (
    <Canvas
      style={{ width: '100%', height: '100%', borderRadius: '30px' }}
      camera={{ position: [0, 2, 100], fov: 60 }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} />
      <Suspense fallback={<Loader />}>
        <Model mtlFile={mtlFile} objFile={objFile} />
      </Suspense>
      <OrbitControls />
    </Canvas>
  );
}
