import React, { useState, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useProgress, Html } from '@react-three/drei';
import { MTLLoader, OBJLoader } from 'three-stdlib';
import { Suspense } from 'react';

// 텍스처 로더를 모듈 레벨에서 재사용 (싱글톤 패턴)
const textureLoader = new THREE.TextureLoader();

// 텍스처 로딩 (원본 방식에 가깝게)
const textureCache = new Map();
const loadTexture = (url) => {
  if (textureCache.has(url)) {
    return textureCache.get(url);
  }
  
  const texture = textureLoader.load(url);
  textureCache.set(url, texture);
  return texture;
};

// 텍스처 미리 로드
const emissiveMaps = {
  blue: loadTexture('/models/emissiveMap1_blue.png'),
  green: loadTexture('/models/emissiveMap1_green.png'),
  orange: loadTexture('/models/emissiveMap1_orange.png'),
};

// 모델 캐시 시스템
const modelCache = new Map();

function Model({ mtlFile, objFile }) {
  const [obj, setObj] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  
  // 캐시 키 생성
  const cacheKey = `${mtlFile}-${objFile}`;
  
  // 메모이제이션으로 불필요한 재렌더링 방지
  const modelKey = useMemo(() => cacheKey, [mtlFile, objFile]);

  useEffect(() => {
    // 캐시에서 먼저 확인
    if (modelCache.has(modelKey)) {
      setObj(modelCache.get(modelKey));
      return;
    }

    const loadModel = async () => {
      try {
        // MTL 파일 로드 (Promise 기반으로 변경)
        const mtlLoader = new MTLLoader();
        
        const materials = await new Promise((resolve, reject) => {
          mtlLoader.load(
            mtlFile, 
            resolve, 
            (progress) => setLoadingProgress(progress.loaded / progress.total * 50), // 50%까지 MTL
            reject
          );
        });

        materials.preload();

        // 재질 설정 (원본과 동일하게)
        Object.values(materials.materials).forEach((mat) => {
          mat.emissive = new THREE.Color(0xffffff);
          mat.emissiveIntensity = 1;

          if (mtlFile.includes('blue')) mat.emissiveMap = emissiveMaps.blue;
          else if (mtlFile.includes('green')) mat.emissiveMap = emissiveMaps.green;
          else if (mtlFile.includes('orange')) mat.emissiveMap = emissiveMaps.orange;

          mat.needsUpdate = true;
        });

        // OBJ 파일 로드
        const objLoader = new OBJLoader();
        objLoader.setMaterials(materials);

        const object = await new Promise((resolve, reject) => {
          objLoader.load(
            objFile,
            resolve,
            (progress) => setLoadingProgress(50 + (progress.loaded / progress.total * 50)), // 50%~100%
            reject
          );
        });

        // 지오메트리 처리 (더 보수적으로)
        object.traverse((child) => {
          if (child.isMesh) {
            // 기본적인 계산만 수행
            child.geometry.computeBoundingBox();
            if (!child.geometry.attributes.normal) {
              child.geometry.computeVertexNormals();
            }
          }
        });

        // 캐시에 저장
        modelCache.set(modelKey, object);
        setObj(object);
        
      } catch (error) {
        console.error('모델 로드 실패:', error);
      }
    };

    loadModel();
  }, [modelKey, mtlFile, objFile]);

  if (!obj) {
    return (
      <Html center>
        <div style={{ 
          color: 'white', 
          fontSize: '14px', 
          textAlign: 'center',
          backgroundColor: 'rgba(0,0,0,0.7)',
          padding: '10px',
          borderRadius: '5px'
        }}>
          로딩 중... {Math.round(loadingProgress)}%
        </div>
      </Html>
    );
  }

  return <primitive object={obj} scale={0.5} position={[0, -45, 0]} />;
}

// 최적화된 로더 컴포넌트
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div style={{
        color: 'white',
        fontSize: '16px',
        fontWeight: 'bold',
        textAlign: 'center',
        backgroundColor: 'rgba(0,0,0,0.8)',
        padding: '15px 20px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
      }}>
        {progress.toFixed(0)}% 로드됨
      </div>
    </Html>
  );
}

export default function ModelViewer({ mtlFile, objFile }) {
  return (
    <Canvas
      style={{ 
        width: '100%', 
        height: '100%', 
        borderRadius: '17px',
        backgroundColor: '#F9E4B7' // 이 부분이 제대로 적용되지 않을 수 있음
      }}
      camera={{ 
        position: [0, 2, 100], 
        fov: 60,
        near: 0.1,
        far: 2000 
      }}
      gl={{
        antialias: window.devicePixelRatio <= 1,
        alpha: true, // false → true로 변경
        powerPreference: 'high-performance',
        // 명시적으로 배경색 설정
        clearColor: '#F9E4B7'
      }}
      // scene 배경색 설정 추가
      onCreated={({ scene, gl }) => {
        scene.background = new THREE.Color('#F9E4B7');
        gl.setClearColor('#F9E4B7', 1);
      }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      
      <Suspense fallback={<Loader />}>
        <Model mtlFile={mtlFile} objFile={objFile} />
      </Suspense>
      
      <OrbitControls 
        enableDamping={true}
        dampingFactor={0.05}
        maxDistance={200}
        minDistance={10}
      />
    </Canvas>
  );
}