import * as THREE from "three";
import * as CANNON from "cannon-es";
import { PhysicsObject } from "./PhysicsObject";
import { Player } from "./Player";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import CannonDebugger from "cannon-es-debugger";

export class GameEngine {
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private world!: CANNON.World;
  private objects: PhysicsObject[] = [];
  private player!: Player;
  private controls!: OrbitControls;
  private cameraOffset = new THREE.Vector3(0, 5, 8);
  private targetCameraPos = new THREE.Vector3();
  private lastPlayerPos = new THREE.Vector3();
  private playerDelta = new THREE.Vector3();
  private cannonDebugger!: ReturnType<typeof CannonDebugger>;

  private keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
  };

  constructor(container: HTMLElement) {
    this.initScene();
    this.initCamera();
    this.initRenderer(container);
    this.initLights();
    this.initEnvironment();
    this.initPhysics();
    this.cannonDebugger = CannonDebugger(this.scene, this.world, {
      color: 0x00ff00,
    });
    this.player = new Player(this.scene, this.world);
    this.objects.push(
      new PhysicsObject(this.scene, this.world, {
        position: new THREE.Vector3(3, 8, -2),
        color: 0xff5500,
      }),
    );

    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("keypress", this.handleKeyPress);
    this.renderer.setAnimationLoop(this.animate);
  }

  private initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb); // sky blue
    this.scene.fog = new THREE.Fog(0x87ceeb, 20, 100); // matches the sky so the grid fades smoothly
  }

  private initCamera() {
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    this.camera.position.set(0, 5, 7);
    this.camera.lookAt(0, 0, 0);
  }

  private initRenderer(container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    container.appendChild(this.renderer.domElement);
  }

  private initLights() {
    // Subtle blue sky bounce + warm ground bounce keeps colors natural
    const hemiLight = new THREE.HemisphereLight(0xddeeff, 0x8d8d8d, 2.5);
    hemiLight.position.set(0, 20, 0);
    this.scene.add(hemiLight);

    // Soft warm sunlight
    const dirLight = new THREE.DirectionalLight(0xfff4d6, 2);
    dirLight.position.set(-1, 5, 4);
    this.scene.add(dirLight);
  }

  private initEnvironment() {
    // Large floor plane
    const planeGeometry = new THREE.PlaneGeometry(2000, 2000);
    const planeMaterial = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -Math.PI / 2;
    this.scene.add(plane);

    // Subtle fading grid
    const gridHelper = new THREE.GridHelper(200, 40, 0x000000, 0x000000);
    const gridMaterial = gridHelper.material as THREE.Material;
    gridMaterial.opacity = 0.2;
    gridMaterial.transparent = true;
    this.scene.add(gridHelper);
  }

  private initPhysics() {
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.82, 0),
    });

    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Plane(),
    });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(groundBody);
  }

  private animate = () => {
    this.world.fixedStep();
    this.cannonDebugger.update();
    this.player.update(this.keys);
    for (const obj of this.objects) {
      obj.sync();
    }
    const playerPos = this.player.mesh.position;
    this.playerDelta.subVectors(playerPos, this.controls.target);

    // 2. Move both the camera and the orbit target by that exact amount
    this.camera.position.add(this.playerDelta);
    this.controls.target.copy(playerPos);

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.code === "KeyW" || e.code === "ArrowUp") this.keys.forward = true;
    if (e.code === "KeyS" || e.code === "ArrowDown") this.keys.backward = true;
    if (e.code === "KeyA" || e.code === "ArrowLeft") this.keys.left = true;
    if (e.code === "KeyD" || e.code === "ArrowRight") this.keys.right = true;
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    if (e.code === "KeyW" || e.code === "ArrowUp") this.keys.forward = false;
    if (e.code === "KeyS" || e.code === "ArrowDown") this.keys.backward = false;
    if (e.code === "KeyA" || e.code === "ArrowLeft") this.keys.left = false;
    if (e.code === "KeyD" || e.code === "ArrowRight") this.keys.right = false;
  };
  private handleKeyPress = (e: KeyboardEvent) => {
    if (e.code == "KeyR") {
      this.player.body.position.set(0, 5, 0);
      this.player.body.velocity.set(0, 0, 0);
      this.player.body.angularVelocity.set(0, 0, 0);
      this.player.body.quaternion.set(0, 0, 0, 1);
      this.player.sync();
    }
  };
  public dispose() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("keypress", this.handleKeyPress);

    this.controls.dispose();
    this.renderer.setAnimationLoop(null);
    this.renderer.domElement.remove();
  }
}
