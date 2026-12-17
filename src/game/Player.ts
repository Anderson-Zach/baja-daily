import * as THREE from "three";
import * as CANNON from "cannon-es";
import { PhysicsObject } from "./PhysicsObject";

export class Player extends PhysicsObject {
  constructor(scene: THREE.Scene, world: CANNON.World) {
    super(scene, world, {
      radius: 1,
      mass: 5,
      position: new THREE.Vector3(0, 5, 0),
    });

    //this.body.linearDamping = 0.4; // stops faster when you release keys
    //this.body.angularDamping = 0.4; // keeps spin from running wild
  }

  public update(keys: { forward: boolean; backward: boolean; left: boolean; right: boolean }) {
    const force = 50;

    if (keys.forward) this.body.applyForce(new CANNON.Vec3(0, 0, -force));
    if (keys.backward) this.body.applyForce(new CANNON.Vec3(0, 0, force));
    if (keys.left) this.body.applyForce(new CANNON.Vec3(-force, 0, 0));
    if (keys.right) this.body.applyForce(new CANNON.Vec3(force, 0, 0));

    this.sync();
  }
}
