const playerMesh = new THREE.Group(), skinMat = new THREE.MeshLambertMaterial({ color: 0xffccaa });
[-0.14, 0.14].forEach(lx => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.6), new THREE.MeshLambertMaterial({ color: 0x273c75 })); l.position.set(lx, 0.3, 0); playerMesh.add(l); });
const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.7), new THREE.MeshLambertMaterial({ color: 0xe84118 })); torso.position.y = 0.9;
const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.28), skinMat); pHead.position.y = 1.5;
const hair = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshLambertMaterial({ color: 0x2f3640 })); hair.position.set(0, 1.53, -0.03);
const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), skinMat); leftArm.position.set(-0.4, 0.95, 0.05);
const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), skinMat); rightArm.position.set(0.4, 0.95, 0.05);
playerMesh.add(torso, pHead, hair, leftArm, rightArm); playerMesh.visible = false; parkScene.add(playerMesh);

const fpHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.45), skinMat); fpHand.position.set(0.35, -0.35, -0.55); fpHand.visible = false;
camera.add(fpHand); scene.add(camera);

function createPet(type, color, x, z, name, prefix) {
    const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color }), wMat = new THREE.MeshLambertMaterial({ color: 0xffffff }), bMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.8), mat); body.position.y = 0.42;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.42), mat); head.position.set(0, 0.8, 0.42);
    g.add(body, head);
    [-0.11, 0.11].forEach(ex => { const ew = new THREE.Mesh(new THREE.SphereGeometry(0.05), wMat); ew.position.set(ex, 0.84, 0.62); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.03), bMat); pu.position.set(ex, 0.84, 0.655); g.add(ew, pu); });
    [[-0.16, 0.28], [0.16, 0.28], [-0.16, -0.28], [0.16, -0.28]].forEach(lp => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.28), mat); leg.position.set(lp[0], 0.16, lp[1]); g.add(leg); });
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.5), mat); tail.position.set(0, 0.58, -0.52); tail.rotation.x = -0.7; g.add(tail);
    if (type === 'cat') { [-0.13, 0.13].forEach(ex => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), mat); ear.position.set(ex, 1.08, 0.42); g.add(ear); }); }
    else { const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.24), wMat); snout.position.set(0, 0.72, 0.68); [-0.24, 0.24].forEach(ex => { const ear = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.18), new THREE.MeshLambertMaterial({ color: 0x57606f })); ear.position.set(ex, 0.78, 0.42); g.add(ear); }); g.add(snout); }
    g.position.set(x, getTerrainY(x, z), z); parkScene.add(g);
    return { mesh: g, tail, name, prefix, hunger: 90, happy: 80, jumpVel: 0, jumping: false, spin: 0, runningCourse: false, step: 0 };
}
var pets = [createPet('cat', 0xff9f43, -3, 0, 'Барсик', 'b'), createPet('dog', 0xa4b0be, 1, 2, 'Шарик', 's')];

const riverDucks = [], dYel = new THREE.MeshLambertMaterial({ color: 0xffdd00 }), dBeak = new THREE.MeshLambertMaterial({ color: 0xff6b00 }), dEye = new THREE.MeshBasicMaterial({ color: 0x111111 });
[-8, -2.5, 9.5].forEach((sx, i) => {
    const dg = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), dYel); b.scale.set(0.95, 0.78, 1.35);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), dYel); h.position.set(0, 0.22, 0.2);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.18), dBeak); bk.position.set(0, 0.19, 0.39);
    [-0.085, 0.085].forEach(ex => { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028), dEye); eye.position.set(ex, 0.25, 0.31); dg.add(eye); });
    dg.add(b, h, bk); dg.position.set(sx, -0.03, riverZ); parkScene.add(dg); riverDucks.push({ mesh: dg, baseX: sx, phase: i * 2.1 });
});

const cars = [], peds = [];
[0xff4757, 0x1e90ff, 0xffd32a, 0x2ed573].forEach((col, i) => {
    const cg = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 2.6), new THREE.MeshLambertMaterial({ color: col })); body.position.y = 0.45;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.48, 1.4), new THREE.MeshBasicMaterial({ color: 0x81ecec })); cab.position.set(0, 0.92, -0.1);
    cg.add(body, cab); parkScene.add(cg); cars.push({ mesh: cg, progress: i * 0.25, speed: 0.0014 });
});
[0x9b59b6, 0x00cec9, 0xe84393, 0xfdcb6e].forEach((col, i) => {
    const pg = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.75), new THREE.MeshLambertMaterial({ color: col })); t.position.y = 0.6;
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.23), skinMat); h.position.y = 1.25; pg.add(t, h); parkScene.add(pg); peds.push({ mesh: pg, side: i, offset: -12 + i * 6, dir: i % 2 === 0 ? 1 : -1 });
});

const leashGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const leashLine = new THREE.Line(leashGeo, new THREE.LineBasicMaterial({ color: 0xff3f34 }));
leashLine.visible = false; parkScene.add(leashLine);
function getLoopPos(t, R) { const p = (t % 1) * 4, L = R * 2; if (p < 1) return { x: -R + p * L, z: -R, rot: Math.PI / 2 }; if (p < 2) return { x: R, z: -R + (p - 1) * L, rot: 0 }; if (p < 3) return { x: R - (p - 2) * L, z: R, rot: -Math.PI / 2 }; return { x: -R, z: R - (p - 3) * L, rot: Math.PI }; }
