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
const renderer: THREE.WebGLRenderer = new THREE.WebGLRenderer({canvas} as any);
const scene: THREE.Scene = new THREE.Scene();

function getSize(): SIZE {
  return {
    width: window.innerWidth,
    height: window.innerHeight
  }
}

// 3D Model
const loader: GLTFLoader = new GLTFLoader();
loader.load('models/FlightHelmet/glTF/FlightHelmet.gltf',(gltf: any) => {
  console.log("Gltf: ",gltf);
  const modelHelper = gui.addFolder('Model');
  gltf.scene.scale.set(10,10,10);
  gltf.scene.position.set(0, -4, 0);
  gltf.scene.rotation.y = Math.PI * 0.5;
  scene.add(gltf.scene);
  modelHelper.add(gltf.scene.rotation,'y').min(-Math.PI).max(Math.PI).step(0.01).name("Model Rotation");
},(inProgress: any) => {
  console.log("Progress: ",inProgress);
},(error: any) => {
  console.log("Error: ",error);
});

// Lights
const directionalLight: THREE.DirectionalLight = new THREE.DirectionalLight('#ffffff',1);
directionalLight.position.set(0.25,3,-2.25);
// directionalLight.lookAt(mesh.position);
scene.add(directionalLight);

const directionalLightHelper: THREE.DirectionalLightHelper = new THREE.DirectionalLightHelper(directionalLight);
scene.add(directionalLightHelper);

// Lights dat.gui helper
const lightHelper = gui.addFolder('Light helper');
lightHelper.add(directionalLight,'intensity').min(0).max(1).step(0.001);
lightHelper.add(directionalLight.position,'x').min(0).max(5).step(0.001);
lightHelper.add(directionalLight.position,'y').min(0).max(5).step(0.001);
lightHelper.add(directionalLight.position,'z').min(0).max(5).step(0.001);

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

// Renderer
renderer.setSize(size.width,size.height);
renderer.render(scene,camera);
