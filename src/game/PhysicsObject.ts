import * as THREE from "three";
import * as CANNON from "cannon-es";

export class PhysicsObject {
  public mesh: THREE.Mesh;
  public body: CANNON.Body;

  constructor(
    scene: THREE.Scene,
    world: CANNON.World,
    options: {
      radius?: number;
      mass?: number;
      position?: THREE.Vector3;
      color?: number;
    } = {},
  ) {
    const radius = options.radius ?? 1;
    const mass = options.mass ?? 5;
    const pos = options.position ?? new THREE.Vector3(0, 5, 0);

    const geometry = new THREE.BoxGeometry(5,5,5);
    const material = new THREE.MeshStandardMaterial({
      map: this.createCheckerTexture(),
      color: options.color ?? 0xffffff, // tints the white squares!
    });
    this.mesh = new THREE.Mesh(geometry, material);
    scene.add(this.mesh);
    const halfExtents = new CANNON.Vec3(2, 2, 2)
    this.body = new CANNON.Body({
      mass,
      shape: new CANNON.Box(halfExtents),
      position: new CANNON.Vec3(pos.x, pos.y, pos.z),
    });
    world.addBody(this.body);
  }

  public sync() {
    this.mesh.position.copy(this.body.position);
    this.mesh.quaternion.copy(this.body.quaternion);
  }

  private createCheckerTexture(): THREE.CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;

    const size = 64;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#ffffff" : "#222222";
        ctx.fillRect(x * size, y * size, size, size);
      }
    }

    return new THREE.CanvasTexture(canvas);
  }
}
