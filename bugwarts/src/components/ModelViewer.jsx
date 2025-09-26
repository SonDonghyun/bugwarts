import React, { useState, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useProgress, Html } from '@react-three/drei';
import { MTLLoader, OBJLoader } from 'three-stdlib';
import { Suspense } from 'react';

// 텍스처 로더를 모듈 레벨에서 재사용 (싱글톤 패턴)
const textureLoader = new THREE.TextureLoader();

// 텍스처 캐싱 시스템
const textureCache = new Map();
const loadTexture = (url) => {
  if (textureCache.has(url)) {
    return textureCache.get(url);
  }
  
  const texture = textureLoader.load(url, 
    // onLoad - 텍스처 압축 최적화
    (texture) => {
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.flipY = false; // GPU 처리 최적화
    }
  );
  
  textureCache.set(url, texture);
  return texture;
};

// 미리 텍스처 로드 (프리로딩)
const preloadTextures = () => {
  const textureUrls = [
    '/models/emissiveMap1_blue.png',
    '/models/emissiveMap1_green.png', 
    '/models/emissiveMap1_orange.png'
  ];
  
  return textureUrls.reduce((acc, url) => {
    acc[url.match(/emissiveMap1_(\w+)\.png/)[1]] = loadTexture(url);
    return acc;
  }, {});
};

// 전역 텍스처 맵 (한 번만 로드)
const emissiveMaps = preloadTextures();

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

        // 재질 최적화
        Object.values(materials.materials).forEach((mat) => {
          // 불필요한 계산 제거
          mat.emissive = new THREE.Color(0xffffff);
          mat.emissiveIntensity = 1;
          
          // 파일명 기반 텍스처 매핑 (더 효율적인 조건문)
          const colorType = mtlFile.includes('blue') ? 'blue' : 
                          mtlFile.includes('green') ? 'green' : 'orange';
          mat.emissiveMap = emissiveMaps[colorType];
          
          // GPU 최적화
          mat.transparent = false;
          mat.alphaTest = 0;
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

        // 지오메트리 최적화
        object.traverse((child) => {
          if (child.isMesh) {
            // 바운딩 박스 계산 최적화
            child.geometry.computeBoundingBox();
            child.geometry.computeVertexNormals();
            
            // 메모리 사용량 최적화
            child.geometry.deleteAttribute('uv2');
            child.castShadow = false;
            child.receiveShadow = false;
            
            // LOD (Level of Detail) 준비
            child.frustumCulled = true;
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
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)'
      }}
      camera={{ 
        position: [0, 2, 100], 
        fov: 60,
        near: 0.1,
        far: 2000 
      }}
      gl={{
        antialias: window.devicePixelRatio <= 1, // 저해상도에서만 안티앨리어싱
        alpha: false, // 투명도 비활성화로 성능 개선
        powerPreference: 'high-performance'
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