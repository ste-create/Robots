var playerMesh = new THREE.Group(), skinMat = new THREE.MeshLambertMaterial({ color: 0xffccaa });
[-0.14, 0.14].forEach(lx => { var l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.6), new THREE.MeshLambertMaterial({ color: 0x273c75 })); l.position.set(lx, 0.3, 0); playerMesh.add(l); });
var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.7), new THREE.MeshLambertMaterial({ color: 0xe84118 })); torso.position.y = 0.9;
var pHead = new THREE.Mesh(new THREE.SphereGeometry(0.28), skinMat); pHead.position.y = 1.5;
var hair = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshLambertMaterial({ color: 0x2f3640 })); hair.position.set(0, 1.53, -0.03);
var leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), skinMat); leftArm.position.set(-0.4, 0.95, 0.05);
var rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), skinMat); rightArm.position.set(0.4, 0.95, 0.05);
playerMesh.add(torso, pHead, hair, leftArm, rightArm); playerMesh.visible = false; parkScene.add(playerMesh);

var fpHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.45), skinMat); fpHand.position.set(0.35, -0.35, -0.55); fpHand.visible = false;
camera.add(fpHand); scene.add(camera);

function createPet(type, color, x, z, name, prefix) {
    var g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color }), wMat = new THREE.MeshLambertMaterial({ color: 0xffffff }), bMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    var body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.8), mat); body.position.y = 0.42;
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.42), mat); head.position.set(0, 0.8, 0.42);
    g.add(body, head);
    [-0.11, 0.11].forEach(ex => { var ew = new THREE.Mesh(new THREE.SphereGeometry(0.05), wMat); ew.position.set(ex, 0.84, 0.62); var pu = new THREE.Mesh(new THREE.SphereGeometry(0.03), bMat); pu.position.set(ex, 0.84, 0.655); g.add(ew, pu); });
    [[-0.16, 0.28], [0.16, 0.28], [-0.16, -0.28], [0.16, -0.28]].forEach(lp => { var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.28), mat); leg.position.set(lp[0], 0.16, lp[1]); g.add(leg); });
    var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.5), mat); tail.position.set(0, 0.58, -0.52); tail.rotation.x = -0.7; g.add(tail);
    if (type === 'cat') { [-0.13, 0.13].forEach(ex => { var ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), mat); ear.position.set(ex, 1.08, 0.42); g.add(ear); }); }
    else { var snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.24), wMat); snout.position.set(0, 0.72, 0.68); [-0.24, 0.24].forEach(ex => { var ear = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.18), new THREE.MeshLambertMaterial({ color: 0x57606f })); ear.position.set(ex, 0.78, 0.42); g.add(ear); }); g.add(snout); }
    g.position.set(x, getTerrainY(x, z), z); parkScene.add(g);
    return { mesh: g, tail: tail, name: name, prefix: prefix, hunger: 90, happy: 80, jumpVel: 0, jumping: false, spin: 0, runningCourse: false, step: 0 };
}
var pets = [createPet('cat', 0xff9f43, -3, 0, 'Барсик', 'b'), createPet('dog', 0xa4b0be, 1, 2, 'Шарик', 's')];

var riverDucks = [], dYel = new THREE.MeshLambertMaterial({ color: 0xffdd00 }), dBeak = new THREE.MeshLambertMaterial({ color: 0xff6b00 }), dEye = new THREE.MeshBasicMaterial({ color: 0x111111 });
[-8, -2.5, 9.5].forEach((sx, i) => {
    var dg = new THREE.Group();
    var b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), dYel); b.scale.set(0.95, 0.78, 1.35);
    var h = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), dYel); h.position.set(0, 0.22, 0.2);
    var bk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.18), dBeak); bk.position.set(0, 0.19, 0.39);
    [-0.085, 0.085].forEach(ex => { var eye = new THREE.Mesh(new THREE.SphereGeometry(0.028), dEye); eye.position.set(ex, 0.25, 0.31); dg.add(eye); });
    dg.add(b, h, bk); dg.position.set(sx, -0.03, riverZ); parkScene.add(dg); riverDucks.push({ mesh: dg, baseX: sx, phase: i * 2.1 });
});

var cars = [], peds = [];
[0xff4757, 0x1e90ff, 0xffd32a, 0x2ed573].forEach((col, i) => {
    var cg = new THREE.Group(); var body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 2.6), new THREE.MeshLambertMaterial({ color: col })); body.position.y = 0.45;
    var cab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.48, 1.4), new THREE.MeshBasicMaterial({ color: 0x81ecec })); cab.position.set(0, 0.92, -0.1);
    cg.add(body, cab); parkScene.add(cg); cars.push({ mesh: cg, progress: i * 0.25, speed: 0.0014 });
});
[0x9b59b6, 0x00cec9, 0xe84393, 0xfdcb6e].forEach((col, i) => {
    var pg = new THREE.Group(); var t = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.75), new THREE.MeshLambertMaterial({ color: col })); t.position.y = 0.6;
    var h = new THREE.Mesh(new THREE.SphereGeometry(0.23), skinMat); h.position.y = 1.25; pg.add(t, h); parkScene.add(pg); peds.push({ mesh: pg, side: i, offset: -12 + i * 6, dir: i % 2 === 0 ? 1 : -1 });
});

var leashGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
var leashLine = new THREE.Line(leashGeo, new THREE.LineBasicMaterial({ color: 0xff3f34 }));
leashLine.visible = false; parkScene.add(leashLine);
function getLoopPos(t, R) { var p = (t % 1) * 4, L = R * 2; if (p < 1) return { x: -R + p * L, z: -R, rot: Math.PI / 2 }; if (p < 2) return { x: R, z: -R + (p - 1) * L, rot: 0 }; if (p < 3) return { x: R - (p - 2) * L, z: R, rot: -Math.PI / 2 }; return { x: -R, z: R - (p - 3) * L, rot: Math.PI }; }
function updateUI() {
    document.getElementById('coins').innerText = coins;
    document.getElementById('food').innerText = food;
    document.getElementById('treat').innerText = treat;
    document.getElementById('crumbs').innerText = crumbs;
    pets.forEach(p => { document.getElementById(p.prefix + '-h').style.width = p.hunger + '%'; document.getElementById(p.prefix + '-f').style.width = p.happy + '%'; });
}
function buy(item, price) {
    if (coins < price) { document.getElementById('status').innerText = 'Не хватает монет!'; return; }
    coins -= price; if (item === 'food') food++; else if (item === 'crumbs') crumbs += 3; else treat++;
    updateUI(); document.getElementById('status').innerText = 'Куплено!';
}
var quests = ['Покорми уточек крошками в парке!', 'Погладь Барсика или Шарика!', 'Проведи питомца через барьеры!'];
function openPC() { document.getElementById('qText').innerText = quests[questStep % 3]; document.getElementById('questModal').style.display = 'block'; }
function claimQuest() { coins += 20; updateUI(); questStep++; document.getElementById('questModal').style.display = 'none'; document.getElementById('status').innerText = '💻 Награда +20💰 получена!'; }

function toggleDoor() {
    inFlat = !inFlat; parkScene.visible = !inFlat; flatScene.visible = inFlat;
    scene.background = new THREE.Color(inFlat ? 0x95a5a6 : 0x87ceeb);
    document.getElementById('pcBtn').style.display = 'none';
    if (inFlat) {
        playerPos.x = 0; playerPos.y = 0; playerPos.z = 4.5; yaw = 0;
        document.getElementById('doorBtn').innerText = '🚪 Выйти в парк';
        flatScene.add(playerMesh);
        if (caughtPet) { caughtPet.mesh.position.set(1.2, 0, 4.2); flatScene.add(caughtPet.mesh, leashLine); }
    } else {
        playerPos.x = -12; playerPos.y = 0; playerPos.z = -7.5; yaw = Math.PI;
        document.getElementById('doorBtn').innerText = '🚪 Войти в подъезд';
        parkScene.add(playerMesh);
        if (caughtPet) { parkScene.add(caughtPet.mesh, leashLine); caughtPet.mesh.position.set(-11, 0, -7.5); }
    }
}
function releaseLeash() {
    if (caughtPet) caughtPet.mesh.position.y = getTerrainY(caughtPet.mesh.position.x, caughtPet.mesh.position.z);
    caughtPet = null; leashLine.visible = false;
    document.getElementById('leashBtn').innerText = '🪢 Поймать'; document.getElementById('leashBtn').style.background = '#2ed573';
}
function toggleLeash() {
    if (caughtPet) { document.getElementById('status').innerText = `Вы отпустили ${caughtPet.name}`; releaseLeash(); return; }
    let closest = null, minD = 3.2;
    pets.forEach(p => { if (!p.runningCourse) { const d = Math.hypot(playerPos.x - p.mesh.position.x, playerPos.z - p.mesh.position.z); if (d < minD) { minD = d; closest = p; } } });
    if (closest) { caughtPet = closest; leashLine.visible = true; document.getElementById('leashBtn').innerText = '🔓 Отпустить'; document.getElementById('leashBtn').style.background = '#ff4757'; }
    else document.getElementById('status').innerText = 'Подойди ближе к питомцу!';
}
function toggleCam() { isThirdPerson = !isThirdPerson; playerMesh.visible = isThirdPerson; document.getElementById('camBtn').innerText = isThirdPerson ? '🎥 3-е лицо' : '🎥 1-е лицо'; }
function jump() { if (onGround) { playerVelY = 0.25; onGround = false; } }
function throwCrumbs() {
    if (inFlat || Math.abs(playerPos.z - riverZ) > 4.5) { document.getElementById('status').innerText = 'Подойди ближе к речке!'; return; }
    if (crumbs <= 0) { document.getElementById('status').innerText = 'Нет крошек! Купи в Магазине'; return; }
    crumbs--; updateUI();
    const dropX = playerPos.x - Math.sin(yaw) * 2.2;
    for (let k = 0; k < 5; k++) {
        const cMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.1), new THREE.MeshLambertMaterial({ color: 0xf6e58d }));
        cMesh.position.set(dropX + (Math.random() - 0.5) * 0.9, -0.09, riverZ + (Math.random() - 0.5) * 0.8);
        parkScene.add(cMesh); breadCrumbs.push({ mesh: cMesh, life: 360 });
    }
    document.getElementById('status').innerText = '🍞 Уточки плывут клевать крошки!';
}
function interact(action) {
    let found = false;
    pets.forEach(p => {
        if (!p.runningCourse && Math.hypot(playerPos.x - p.mesh.position.x, playerPos.z - p.mesh.position.z) < 2.8) {
            found = true; p.mesh.lookAt(playerPos.x, p.mesh.position.y, playerPos.z);
            if (action === 'feed') {
                if (treat > 0) { treat--; p.hunger = Math.min(100, p.hunger + 80); p.happy = Math.min(100, p.happy + 80); }
                else if (food > 0) { food--; p.hunger = Math.min(100, p.hunger + 40); }
                else { document.getElementById('status').innerText = 'Нет еды!'; return; }
                p.jumpVel = 0.16; p.jumping = true;
            } else if (action === 'pet') { p.happy = Math.min(100, p.happy + 15); petAnimTime = 45; document.getElementById('status').innerText = `Вы гладите ${p.name}!`; }
            else if (action === 'train') { p.happy = Math.min(100, p.happy + 20); p.hunger = Math.max(0, p.hunger - 5); p.spin = Math.PI * 2; }
            updateUI();
        }
    });
    if (!found) document.getElementById('status').innerText = 'Подойди ближе к питомцу!';
}
var joyZone = document.getElementById('joyZone'), joyStick = document.getElementById('joyStick');
function updateJoy(t) {
    const r = joyZone.getBoundingClientRect(); let dx = t.clientX - (r.left + 55), dy = t.clientY - (r.top + 55);
    const dist = Math.hypot(dx, dy); if (dist > 38) { dx = (dx / dist) * 38; dy = (dy / dist) * 38; }
    joyStick.style.transform = `translate(${dx}px, ${dy}px)`; joyX = dx / 38; joyZ = dy / 38;
}
joyZone.addEventListener('touchstart', e => { e.stopPropagation(); const t = e.changedTouches[0]; joyTouchId = t.identifier; updateJoy(t); });
joyZone.addEventListener('touchmove', e => { e.stopPropagation(); for (let t of e.changedTouches) if (t.identifier === joyTouchId) updateJoy(t); });
joyZone.addEventListener('touchend', e => { for (let t of e.changedTouches) if (t.identifier === joyTouchId) { joyTouchId = null; joyX = 0; joyZ = 0; joyStick.style.transform = 'translate(0px, 0px)'; } });
renderer.domElement.addEventListener('touchstart', e => { const t = e.changedTouches[0]; camTouchId = t.identifier; lastX = t.clientX; lastY = t.clientY; });
renderer.domElement.addEventListener('touchmove', e => { for (let t of e.changedTouches) if (t.identifier === camTouchId) { yaw -= (t.clientX - lastX) * 0.008; pitch = Math.max(-1.0, Math.min(1.0, pitch - (t.clientY - lastY) * 0.008)); lastX = t.clientX; lastY = t.clientY; } });
document.querySelectorAll('button').forEach(b => b.addEventListener('touchstart', e => e.stopPropagation()));
