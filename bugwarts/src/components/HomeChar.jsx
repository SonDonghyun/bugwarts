import './HomeChar.css';
import BlueCircle from './BlueCircle.jsx';
import YellowCircle from './YellowCircle.jsx';
import PinkCircle from './PinkCircle.jsx';
import ModelViewer from './ModelViewer';
import React, { useState } from 'react';

function HomeChar() {
  const [model, setModel] = useState({
    mtl: 'src/models/base_basic_shaded_blue.mtl',
    obj: 'src/models/base_basic_shaded_blue.obj',
  });

  return (
    <div className="HomeChar-container">
      <div className="home-mag">
        <PinkCircle
          onClick={() => {
            console.log('pink');
            setModel({
              mtl: 'src/models/base_basic_shaded_green.mtl',
              obj: 'src/models/base_basic_shaded_green.obj',
            });
          }}
        />

        <YellowCircle
          onClick={() => {
            console.log('yellow');
            setModel({
              mtl: 'src/models/base_basic_shaded_orange.mtl',
              obj: 'src/models/base_basic_shaded_orange.obj',
            });
          }}
        />

        <BlueCircle
          onClick={() => {
            console.log('yellow');
            setModel({
              mtl: 'src/models/base_basic_shaded_blue.mtl',
              obj: 'src/models/base_basic_shaded_blue.obj',
            });
          }}
        />
      </div>

      <div className="home-char">
        <div style={{ width: '100%', height: '100%' }}>
          {/* 🔑 key를 objFile로 줘서 파일이 바뀔 때마다 새로 로드 */}
          <ModelViewer
            key={model.obj}
            mtlFile={model.mtl}
            objFile={model.obj}
          />
        </div>
      </div>
    </div>
  );
}

export default HomeChar;
