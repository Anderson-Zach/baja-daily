import * as THREE from "three";
import * as CANNON from "cannon-es";

export class GameEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.Camera;
  private cube: THREE.Mesh;
  private world: CANNON.World;
  private sphereMesh: THREE.Mesh;
  private sphereBody: CANNON.Body;

  constructor(container: HTMLElement) {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    this.camera.position.set(0, 5, 7);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(this.renderer.domElement);
    const color = 0xffffff;
    const intensity = 3;
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(-1, 2, 4);
    this.scene.add(light);

    const geometry2 = new THREE.PlaneGeometry(10, 10);
    const material2 = new THREE.MeshBasicMaterial({ color: 0xaaaaaa, side: THREE.DoubleSide });
    const plane = new THREE.Mesh(geometry2, material2);
    this.scene.add(plane);
    plane.rotation.x = Math.PI / 2;

    const size = 10;
    const divisions = 10;
    const gridHelper = new THREE.GridHelper(size, divisions);
    gridHelper.position.y = 0.01;
    this.scene.add(gridHelper);
    const radius3 = 1; // m
    const geometry3 = new THREE.SphereGeometry(radius3);
    const material3 = new THREE.MeshNormalMaterial();
    this.sphereMesh = new THREE.Mesh(geometry3, material3);
    this.scene.add(this.sphereMesh);

    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.82, 0), // m/s²
    });

    const radius = 1; // m
    this.sphereBody = new CANNON.Body({
      mass: 5, // kg
      shape: new CANNON.Sphere(radius),
    });
    this.sphereBody.position.set(0, 10, 0); // m
    this.world.addBody(this.sphereBody);

    // Create a static plane for the ground
    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC, // can also be achieved by setting the mass to 0
      shape: new CANNON.Plane(),
    });
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0); // make it face up
    this.world.addBody(groundBody);

    this.renderer.setAnimationLoop(this.animate);
  }

  private animate = (time: number) => {
    this.world.fixedStep();

    const force = 20;

    if (this.keys.forward) {
      this.sphereBody.applyForce(new CANNON.Vec3(0, 0, -force));
    }
    if (this.keys.backward) {
      this.sphereBody.applyForce(new CANNON.Vec3(0, 0, force));
    }
    if (this.keys.left) {
      this.sphereBody.applyForce(new CANNON.Vec3(-force, 0, 0));
    }
    if (this.keys.right) {
      this.sphereBody.applyForce(new CANNON.Vec3(force, 0, 0));
    }

    this.sphereMesh.position.copy(this.sphereBody.position);
    this.sphereMesh.quaternion.copy(this.sphereBody.quaternion);
    this.renderer.render(this.scene, this.camera);
  };

  private keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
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

  public dispose() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    this.renderer.setAnimationLoop(null);
  }
}
