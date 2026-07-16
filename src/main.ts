import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import { GLTFLoader } from 'three/examples/jsm/Addons.js';
import * as dat from 'dat.gui';

const gui: any = new dat.GUI();

interface SIZE {
  width: number,
  height: number
}

const canvas: HTMLElement | null = document.getElementById('three-js');
const renderer: THREE.WebGLRenderer = new THREE.WebGLRenderer(
  {
    canvas, 
    antialias: true
  } as any
);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene: THREE.Scene = new THREE.Scene();

function getSize(): SIZE {
  return {
    width: window.innerWidth,
    height: window.innerHeight
  }
}

const guiObject = {
  envMapIntensity: 1
}

// Environment map
const environmentMap: THREE.CubeTexture = new THREE.CubeTextureLoader().load([
  '/environmentMaps/0/px.png',
  '/environmentMaps/0/nx.png',
  '/environmentMaps/0/py.png',
  '/environmentMaps/0/ny.png',
  '/environmentMaps/0/pz.png',
  '/environmentMaps/0/nz.png',
],
() => {console.log("load")},
() => {console.log("progress")},
() => {console.log("Error")});

scene.background = environmentMap;

// Update all materials
const updateAllMaterials = () => {
  /**
   * Updating individual mesh in model
   */
  scene.traverse((child: any) => {
    if(child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
      child.material.envMap = environmentMap;
      child.receiveShadow = true;
      child.castShadow = true;
      child.material.envMapIntensity = guiObject.envMapIntensity;
    }
  });
  scene.environmentIntensity = guiObject.envMapIntensity;
};

// 3D Model
const loader: GLTFLoader = new GLTFLoader();
loader.load('models/FlightHelmet/glTF/FlightHelmet.gltf',(gltf: any) => {
  scene.add(gltf.scene);
  tweekFor3DModel(gltf);
  scene.environment = environmentMap;
  updateAllMaterials();
},(inProgress: any) => {
  console.log("Progress: ",inProgress);
},(error: any) => {
  console.log("Error: ",error);
});

// Lights
const directionalLight: THREE.DirectionalLight = new THREE.DirectionalLight('#ffffff',1);
directionalLight.position.set(3,1,6);
directionalLight.castShadow = true;
directionalLight.target.position.set(0,-1,0);
directionalLight.target.updateMatrixWorld();
directionalLight.shadow.camera.far = 15;
directionalLight.shadow.mapSize.set(512,512);
scene.add(directionalLight);

const directionalLightHelper: THREE.CameraHelper = new THREE.CameraHelper(directionalLight.shadow.camera);
scene.add(directionalLightHelper);

// Camera
let size: SIZE = getSize();
const fieldOfView: number = 45;
const aspectRatio: number = size.width / size.height;
const camera: THREE.PerspectiveCamera = new THREE.PerspectiveCamera(fieldOfView,aspectRatio);
camera.position.z = 10;
scene.add(camera);

const controls: OrbitControls = new OrbitControls(camera,canvas);

window.addEventListener('resize',() => {
  size = getSize();
  camera.aspect = size.width / size.height;
  camera.updateProjectionMatrix();            // This line is important
  renderer.setSize(size.width,size.height);
  renderer.setPixelRatio(window.devicePixelRatio);
});

renderer.setAnimationLoop(animation);

function animation() {
  controls.update();
  renderer.render(scene,camera);
}

// Helpers

// Adding model to dat.gui
function tweekFor3DModel(gltf: any) {
  const modelHelper = gui.addFolder('Model');
  gltf.scene.scale.set(10,10,10);
  gltf.scene.position.set(0, -4, 0);
  gltf.scene.rotation.y = Math.PI * 0.5;
  modelHelper.add(gltf.scene.rotation,'y').min(-Math.PI).max(Math.PI).step(0.01).name("Model Rotation");
}

gui.add(guiObject,'envMapIntensity').min(0).max(15).step(0.1).onChange(updateAllMaterials);

renderer.toneMapping = THREE.ReinhardToneMapping;
gui.add(renderer,'toneMapping',{
  No: THREE.NoToneMapping,
  Linear: THREE.LinearToneMapping,
  Reinhard: THREE.ReinhardToneMapping,
  Cineon: THREE.CineonToneMapping,
  ACESFilmic: THREE.ACESFilmicToneMapping
});

/**
 * Tone mapping exposure
 * The change in tone mapping exposure can only be seen when the tone mapping is not set to NoToneMapping
 */
renderer.toneMappingExposure = 3;
gui.add(renderer,'toneMappingExposure').min(0).max(10).step(0.001);

// Lights dat.gui helper
const lightHelper = gui.addFolder('Light helper');
lightHelper.add(directionalLight,'castShadow');
lightHelper.add(directionalLight,'intensity').min(0).max(10).step(0.001);
lightHelper.add(directionalLight.position,'x').min(-10).max(10).step(0.001);
lightHelper.add(directionalLight.position,'y').min(-10).max(10).step(0.001);
lightHelper.add(directionalLight.position,'z').min(-10).max(10).step(0.001);



// Renderer
renderer.setSize(size.width,size.height);
renderer.render(scene,camera);
