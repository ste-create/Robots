(function() {
    // 1. Смерть при наезде машины на дороге
    var carHitCooldown = false;
    function checkCarHit() {
        requestAnimationFrame(checkCarHit);
        if (inFlat || carHitCooldown || (typeof window.fireStage !== "undefined" && window.fireStage > 0 && window.fireStage < 9)) return;
        cars.forEach(function(c) {
            if (Math.hypot(playerPos.x - c.mesh.position.x, playerPos.z - c.mesh.position.z) < 1.65 && playerPos.y < 1.2) {
                carHitCooldown = true;
                var hpEl = document.getElementById('my-hp'), hgEl = document.getElementById('my-hg');
                if (hpEl) hpEl.style.width = '100%';
                if (hgEl) hgEl.style.width = '100%';
                inFlat = true; parkScene.visible = false; flatScene.visible = true;
                scene.background = new THREE.Color(0x87ceeb); scene.children.forEach(function(o){ if(o.isAmbientLight) o.intensity=0.75; if(o.isDirectionalLight) o.intensity=0.65; });
                playerPos.x = 0; playerPos.y = 0; playerPos.z = 1.8; yaw = Math.PI;
                flatScene.add(playerMesh);
                pets.forEach(function(p, idx) {
                    p.inFlat = true; flatScene.add(p.mesh);
                    p.mesh.position.set(idx === 0 ? -1.6 : 1.8, 0, idx === 0 ? 4.4 : 2.5);
                });
                document.getElementById('doorBtn').innerText = '🚪 Выйти в подъезд';
                document.getElementById('status').innerText = '🚗 Вас сбила машина! Вы возродились дома.';
                setTimeout(function() { carHitCooldown = false; }, 1500);
            }
        });
    }
    checkCarHit();

    // 2. Продуктовый магазин с интерьером и открытым входом (x: 29, z: -3)
    parkScene.children.slice().forEach(function(obj) {
        if (obj.isGroup && Math.abs(obj.position.x - 29) < 0.5 && Math.abs(obj.position.z + 3) < 0.5) parkScene.remove(obj);
    });
    var gShop = new THREE.Group();
    var gWall = new THREE.MeshLambertMaterial({ color: 0x0984e3 });
    var gFloor = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 8.8), new THREE.MeshLambertMaterial({ color: 0xf5f6fa }));
    gFloor.rotation.x = -Math.PI / 2; gFloor.position.y = 0.04;
    var gBack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 9), gWall); gBack.position.set(3.4, 2.6, 0);
    var gSide1 = new THREE.Mesh(new THREE.BoxGeometry(7, 5.2, 0.4), gWall); gSide1.position.set(0, 2.6, -4.4);
    var gSide2 = gSide1.clone(); gSide2.position.z = 4.4;
    var gFront1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 3.1), gWall); gFront1.position.set(-3.4, 2.6, -2.95);
    var gFront2 = gFront1.clone(); gFront2.position.z = 2.95;
    var gTop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.5, 2.8), gWall); gTop.position.set(-3.4, 3.95, 0);
    var gRoof = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.35, 9.4), new THREE.MeshLambertMaterial({ color: 0x2d3436 })); gRoof.position.y = 5.35;
    var gAwning = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, 6.8), new THREE.MeshLambertMaterial({ color: 0xff4757 })); gAwning.position.set(-4.1, 2.85, 0);
    // Прилавки и полки внутри продуктового
    var rack1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.1, 4.0), new THREE.MeshLambertMaterial({ color: 0xe67e22 })); rack1.position.set(2.3, 1.05, -1.6);
    var goods1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 3.5), new THREE.MeshLambertMaterial({ color: 0x2ed573 })); goods1.position.set(2.2, 1.75, -1.6);
    var cashDesk = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 2.4), new THREE.MeshLambertMaterial({ color: 0xffeaa7 })); cashDesk.position.set(-0.8, 0.5, -2.4);
    gShop.add(gFloor, gBack, gSide1, gSide2, gFront1, gFront2, gTop, gRoof, gAwning, rack1, goods1, cashDesk);
    gShop.position.set(29, 0, -3);
    parkScene.add(gShop);

    // Стены продуктового магазина с дверным проёмом (x = 25.6, z = -3)
    var gWalls = [
        { x1: 32.1, x2: 32.8, z1: -7.6, z2: 1.6 },
        { x1: 25.4, x2: 32.8, z1: -7.6, z2: -7.0 },
        { x1: 25.4, x2: 32.8, z1: 1.0, z2: 1.6 },
        { x1: 25.4, x2: 26.0, z1: -7.6, z2: -4.3 },
        { x1: 25.4, x2: 26.0, z1: -1.7, z2: 1.6 }
    ];
    // 3. Подъезд с лестницей на 2-й этаж к квартире №3 + вид на улицу из окна квартиры
    var hallScene = new THREE.Group(); hallScene.visible = false; scene.add(hallScene); hallScene.add(new THREE.AmbientLight(0xffffff, 0.85)); var hL = new THREE.PointLight(0xffeaa7, 0.8, 18); hL.position.set(0, 5.5, 0); hallScene.add(hL);
    var hMat = new THREE.MeshLambertMaterial({ color: 0xf5ebe0 }), hStepM = new THREE.MeshLambertMaterial({ color: 0x8d6e63 });
    var hFloor1 = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), hStepM); hFloor1.rotation.x = -Math.PI / 2;
    var hCeil = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), hMat); hCeil.rotation.x = Math.PI / 2; hCeil.position.y = 6.8;
    var hFloor2 = new THREE.Mesh(new THREE.BoxGeometry(8, 0.25, 4.5), hStepM); hFloor2.position.set(0, 3.1, -2.75);
    hallScene.add(hFloor1, hCeil, hFloor2);
    [[0, 3.4, -5, 8, 6.8, 0.2], [0, 3.4, 5, 8, 6.8, 0.2], [-4, 3.4, 0, 0.2, 6.8, 10], [4, 3.4, 0, 0.2, 6.8, 10]].forEach(function(w) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w[3], w[4], w[5]), hMat); m.position.set(w[0], w[1], w[2]); hallScene.add(m);
    });
    for (var s = 0; s < 12; s++) {
        var st = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.45), hStepM);
        st.position.set(2.5, 0.15 + s * 0.26, 3.8 - s * 0.36); hallScene.add(st);
    }
    var door3 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, 0.15), new THREE.MeshLambertMaterial({ color: 0xd35400 }));
    door3.position.set(-1.5, 4.35, -4.85);
    var num3 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.3, 0.05), new THREE.MeshBasicMaterial({ color: 0xffeaa7 }));
    num3.position.set(-1.5, 5.1, -4.75);
    var hallExit = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.15), new THREE.MeshLambertMaterial({ color: 0x2c3e50 }));
    hallExit.position.set(0, 1.2, 4.85);
    hallScene.add(door3, num3, hallExit);

    // Реальный 3D-вид на парк и улицу за окном квартиры №3
    flatScene.children.slice().forEach(function(o) {
        if (o.geometry && o.geometry.parameters && Math.abs(o.geometry.parameters.width - 2.4) < 0.1) flatScene.remove(o);
    });
    var viewGroup = new THREE.Group();
    var outGrass = new THREE.Mesh(new THREE.PlaneGeometry(28, 36), new THREE.MeshLambertMaterial({ color: 0x4cd137 }));
    outGrass.rotation.x = -Math.PI / 2; outGrass.position.set(-20, -3.2, 0);
    var outRoad = new THREE.Mesh(new THREE.PlaneGeometry(5, 36), new THREE.MeshLambertMaterial({ color: 0x383838 }));
    outRoad.rotation.x = -Math.PI / 2; outRoad.position.set(-13, -3.15, 0);
    var outHouse = new THREE.Mesh(new THREE.BoxGeometry(6, 14, 9), new THREE.MeshLambertMaterial({ color: 0x95a5a6 }));
    outHouse.position.set(-25, 3.8, -2);
    var outTree = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.5, 8), new THREE.MeshLambertMaterial({ color: 0x218c74 }));
    outTree.position.set(-18, -1.2, 4);
    viewGroup.add(outGrass, outRoad, outHouse, outTree);
    flatScene.add(viewGroup);

    var apt3Btn = document.createElement('button');
    apt3Btn.innerText = '🔑 Войти в кв. №3';
    apt3Btn.style.cssText = 'display:none; position:absolute; top:135px; left:50%; transform:translateX(-50%); background:#e67e22; z-index:16; padding:12px 18px; font-size:15px;';
    apt3Btn.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    document.body.appendChild(apt3Btn);

    var inHall = false;
    toggleDoor = function() {
        if (!inFlat && !inHall) {
            inHall = true; parkScene.visible = false; hallScene.visible = true; flatScene.visible = false;
            scene.background = new THREE.Color(0x8d6e63);
            playerPos.x = 0; playerPos.y = 0; playerPos.z = 3.8; yaw = Math.PI;
            hallScene.add(playerMesh);
            pets.forEach(function(p, idx) { p.inFlat = false; hallScene.add(p.mesh); p.mesh.position.set(-1.2 + idx * 1.0, 0, 3.5); });
            document.getElementById('doorBtn').innerText = '🚪 Выйти на улицу';
            document.getElementById('status').innerText = '🏢 Подъезд. Поднимись на 2-й этаж к квартире №3!';
        } else if (inHall) { inFlat = false;
            inHall = false; inFlat = false; hallScene.visible = false; parkScene.visible = true;
            scene.background = new THREE.Color(0x87ceeb); scene.children.forEach(function(o){ if(o.isAmbientLight) o.intensity=0.75; if(o.isDirectionalLight) o.intensity=0.65; });
            playerPos.x = -12; playerPos.y = 0; playerPos.z = -7.5; yaw = Math.PI;
            parkScene.add(playerMesh);
            pets.forEach(function(p, idx) { parkScene.add(p.mesh); p.mesh.position.set(-10.5 - idx * 2.0, 0, -6.5); });
            document.getElementById('doorBtn').innerText = '🚪 Войти в подъезд';
        } else if (inFlat) {
            inFlat = false; inHall = true; flatScene.visible = false; hallScene.visible = true;
            scene.background = new THREE.Color(0x8d6e63);
            playerPos.x = -1.5; playerPos.y = 3.25; playerPos.z = -3.8; yaw = 0;
            hallScene.add(playerMesh);
            pets.forEach(function(p, idx) { p.inFlat = false; hallScene.add(p.mesh); p.mesh.position.set(-0.5 + idx * 0.9, 3.25, -3.5); });
            document.getElementById('doorBtn').innerText = '🚪 Выйти на улицу';
            document.getElementById('pcBtn').style.display = 'none';
        }
    };

    apt3Btn.onclick = function() {
        inHall = false; inFlat = true; hallScene.visible = false; flatScene.visible = true; apt3Btn.style.display = 'none';
        scene.background = new THREE.Color(0x87ceeb); scene.children.forEach(function(o){ if(o.isAmbientLight) o.intensity=0.75; if(o.isDirectionalLight) o.intensity=0.65; });
        playerPos.x = 0; playerPos.y = 0; playerPos.z = 4.5; yaw = 0;
        flatScene.add(playerMesh);
        pets.forEach(function(p, idx) { p.inFlat = true; flatScene.add(p.mesh); p.mesh.position.set(idx === 0 ? -1.6 : 1.8, 0, idx === 0 ? 4.4 : 2.5); });
        document.getElementById('doorBtn').innerText = '🚪 Выйти в подъезд';
        document.getElementById('status').innerText = '🏠 Квартира №3 (2-й этаж)';
    };

    function updateWorldExpand() {
        requestAnimationFrame(updateWorldExpand);
        if (inHall) { inFlat = false;
            inFlat = true; // удерживаем плоский режим без паркового рельефа
            playerPos.x = Math.max(-3.5, Math.min(3.5, playerPos.x));
            playerPos.z = Math.max(-4.5, Math.min(4.5, playerPos.z));
            var hy = 0;
            if (playerPos.x > 1.2 && playerPos.z <= 4.0 && playerPos.z >= -0.5) hy = Math.max(0, Math.min(3.25, ((4.0 - playerPos.z) / 4.3) * 3.25));
            else if (playerPos.z < -0.4 && playerPos.y >= 2.2) hy = 3.25;
             playerVelY = 0; onGround = true;
            document.getElementById('doorBtn').style.display = (hy < 0.5 && playerPos.z > 3.2) ? 'block' : 'none';
            apt3Btn.style.display = (hy > 3.0 && Math.hypot(playerPos.x + 1.5, playerPos.z + 4.2) < 1.8) ? 'block' : 'none';
        } else {
            apt3Btn.style.display = 'none';
            if (!inFlat) {
                // Внутри продуктового магазина (x: 26..32, z: -7..1) открываем меню покупок
                if (playerPos.x > 25.8 && playerPos.x < 32.0 && playerPos.z > -6.8 && playerPos.z < 0.8) {
                    var b = Array.from(document.querySelectorAll('button')).find(function(el) { return el.innerText.indexOf('Продукты') !== -1; });
                    if (b) b.style.display = 'block';
                }
                gWalls.forEach(function(w) {
                    if (playerPos.x > w.x1 && playerPos.x < w.x2 && playerPos.z > w.z1 && playerPos.z < w.z2) {
                        var d1 = Math.abs(playerPos.x - w.x1), d2 = Math.abs(playerPos.x - w.x2), d3 = Math.abs(playerPos.z - w.z1), d4 = Math.abs(playerPos.z - w.z2);
                        var m = Math.min(d1, d2, d3, d4);
                        if (m === d1) playerPos.x = w.x1; else if (m === d2) playerPos.x = w.x2; else if (m === d3) playerPos.z = w.z1; else playerPos.z = w.z2;
                    }
                });
            }
        }
    }
    updateWorldExpand();
})();
