(function() {
    while (flatScene.children.length > 0) flatScene.remove(flatScene.children[0]);

    // Удаляем лишние дубликаты питомцев, если они остались в парке
    parkScene.children.slice().forEach(obj => {
        if (obj.isGroup && obj !== playerMesh && obj !== shop && obj !== niceBridge && obj !== homeB && !pets.some(p => p.mesh === obj) && !cars.some(c => c.mesh === obj) && !peds.some(p => p.mesh === obj) && !riverDucks.some(d => d.mesh === obj) && obj.children.length > 5 && obj.children.length < 15) {
            parkScene.remove(obj);
        }
    });

    // Пол, потолок и стены с тёмными плинтусами
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshLambertMaterial({ color: 0xb87a4b })); fl.rotation.x = -Math.PI / 2;
    var cl = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshLambertMaterial({ color: 0xf5f6fa })); cl.rotation.x = Math.PI / 2; cl.position.y = 3.8;
    flatScene.add(fl, cl);

    var wallM = new THREE.MeshLambertMaterial({ color: 0xf3e9dc }), woodM = new THREE.MeshLambertMaterial({ color: 0x5c3a21 }), tileM = new THREE.MeshLambertMaterial({ color: 0xdff9fb });
    [
        [0, 1.9, -6, 12, 3.8, 0.2, wallM], [-6, 1.9, 0, 0.2, 3.8, 12, wallM],
        [6, 1.9, 0, 0.2, 3.8, 12, wallM], [0, 1.9, 6, 12, 3.8, 0.2, wallM],
        [-3.6, 1.9, -1.5, 4.8, 3.8, 0.18, tileM], [-1.2, 1.9, -4.4, 0.18, 3.8, 3.2, tileM],
        [1.2, 1.9, -3.5, 0.18, 3.8, 5.0, wallM], [4.2, 1.9, -1.0, 3.6, 3.8, 0.18, wallM]
    ].forEach(w => {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w[3], w[4], w[5]), w[6]); m.position.set(w[0], w[1], w[2]);
        var pl = new THREE.Mesh(new THREE.BoxGeometry(w[3] + 0.04, 0.14, w[5] + 0.04), woodM); pl.position.set(w[0], 0.07, w[2]);
        flatScene.add(m, pl);
    });

    // Источники света, исходящие прямо из люстры и настольной лампы
    var ceilingLight = new THREE.PointLight(0xffeaa7, 0.85, 22); ceilingLight.position.set(0, 3.15, 0.5);
    var lampLight = new THREE.PointLight(0xffbe76, 0.55, 10); lampLight.position.set(5.3, 1.15, -5.3);
    flatScene.add(ceilingLight, lampLight);

    // 3D-люстра на потолке в центре
    var chand = new THREE.Group();
    var cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55), woodM); cord.position.y = 3.52;
    var shade = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.28, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0xf6e58d, side: THREE.DoubleSide })); shade.position.y = 3.25;
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11), new THREE.MeshBasicMaterial({ color: 0xfff200 })); bulb.position.y = 3.15;
    chand.add(cord, shade, bulb); chand.position.set(0, 0, 0.5);
    flatScene.add(chand);

    // Окно со шторами в гостиной и картина на стене
    var winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshBasicMaterial({ color: 0x87ceeb })); winGlass.position.set(-5.88, 2.1, 1.8); winGlass.rotation.y = Math.PI / 2;
    [-0.1, 0.1].forEach(z => {});
    var curt1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.45), new THREE.MeshLambertMaterial({ color: 0xe17055 })); curt1.position.set(-5.85, 2.0, 0.5);
    var curt2 = curt1.clone(); curt2.position.z = 3.1;
    var artFrame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 0.06), woodM); artFrame.position.set(-3.2, 2.2, -1.38);
    var artPic = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.7), new THREE.MeshBasicMaterial({ color: 0x00b894 })); artPic.position.set(-3.2, 2.2, -1.34);
    flatScene.add(winGlass, curt1, curt2, artFrame, artPic);
    // Ванная: ванна, туалет, раковина, зеркало, стиралка и коврик
    var tub = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 1.0), new THREE.MeshLambertMaterial({ color: 0xffffff })); tub.position.set(-4.6, 0.33, -5.2);
    var tubW = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.78), new THREE.MeshLambertMaterial({ color: 0x00a8ff })); tubW.rotation.x = -Math.PI / 2; tubW.position.set(-4.6, 0.66, -5.2);
    var toilet = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.65), new THREE.MeshLambertMaterial({ color: 0xffffff })); toilet.position.set(-1.7, 0.24, -5.4);
    var sink = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.55), new THREE.MeshLambertMaterial({ color: 0xffffff })); sink.position.set(-2.7, 0.43, -5.5);
    var mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.85), new THREE.MeshBasicMaterial({ color: 0x81ecec })); mirror.position.set(-2.7, 1.45, -5.88);
    var washer = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.7), new THREE.MeshLambertMaterial({ color: 0xecf0f1 })); washer.position.set(-5.3, 0.45, -3.2);
    var bathMat = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshLambertMaterial({ color: 0x74b9ff })); bathMat.rotation.x = -Math.PI / 2; bathMat.position.set(-4.2, 0.02, -4.0);
    flatScene.add(tub, tubW, toilet, sink, mirror, washer, bathMat);

    // Спальня: кровать, тумбочка со светящейся лампой, книжная полка и компьютер
    var bed = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 2.5), woodM); bed.position.set(4.3, 0.23, -4.4);
    var blanket = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.25, 1.7), new THREE.MeshLambertMaterial({ color: 0x81b29a })); blanket.position.set(4.3, 0.52, -4.0);
    var pillow = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 0.45), new THREE.MeshLambertMaterial({ color: 0xffffff })); pillow.position.set(4.3, 0.56, -5.3);
    var nStand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), woodM); nStand.position.set(5.55, 0.28, -5.4);
    var nLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.28, 12), new THREE.MeshBasicMaterial({ color: 0xffeaa7 })); nLamp.position.set(5.55, 0.72, -5.4);
    var shelf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.9, 1.1), woodM); shelf.position.set(5.65, 0.95, -2.0);
    var pcDesk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.78, 0.8), woodM); pcDesk.position.set(2.3, 0.39, -5.3);
    var pcMon = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.6, 0.08), new THREE.MeshBasicMaterial({ color: 0x0984e3 })); pcMon.position.set(2.3, 1.18, -5.45);
    var pcCase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.54, 0.54), new THREE.MeshLambertMaterial({ color: 0x2d3436 })); pcCase.position.set(2.95, 1.05, -5.3);
    var pcChair = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.5, 0.58), new THREE.MeshLambertMaterial({ color: 0xe84118 })); pcChair.position.set(2.3, 0.25, -4.35);
    flatScene.add(bed, blanket, pillow, nStand, nLamp, shelf, pcDesk, pcMon, pcCase, pcChair);

    // Гостиная, кухня с плитой, лежанки, когтеточка и растение
    var carpet = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.6), new THREE.MeshLambertMaterial({ color: 0xe07a5f })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(-2.8, 0.02, 1.8);
    var sofa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 1.0), new THREE.MeshLambertMaterial({ color: 0x3d5a80 })); sofa.position.set(-3.2, 0.25, 0.2);
    var sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.25), new THREE.MeshLambertMaterial({ color: 0x3d5a80 })); sofaBack.position.set(-3.2, 0.48, -0.2);
    var tvBox = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 0.1), new THREE.MeshBasicMaterial({ color: 0x1e272e })); tvBox.position.set(-3.2, 1.05, 3.6);
    var kitchen = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.92, 0.85), new THREE.MeshLambertMaterial({ color: 0xe9c46a })); kitchen.position.set(3.6, 0.46, 3.8);
    var stove = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.7), new THREE.MeshBasicMaterial({ color: 0x2d3436 })); stove.position.set(3.0, 0.94, 3.8);
    var fridge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.3, 0.9), new THREE.MeshLambertMaterial({ color: 0xecf0f1 })); fridge.position.set(5.2, 1.15, 2.2);
    var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.4), new THREE.MeshLambertMaterial({ color: 0xd35400 })); pot.position.set(-5.3, 0.2, 5.2);
    var plant = new THREE.Mesh(new THREE.SphereGeometry(0.42), new THREE.MeshLambertMaterial({ color: 0x27ae60 })); plant.position.set(-5.3, 0.65, 5.2);
    var exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.15), woodM); exitDoor.position.set(0, 1.2, 5.85);
    flatScene.add(carpet, sofa, sofaBack, tvBox, kitchen, stove, fridge, pot, plant, exitDoor);

    // Лежанки для собаки и кота + когтеточка с домиком
    var dogBed = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.75, 0.16, 16), new THREE.MeshLambertMaterial({ color: 0x1e90ff })); dogBed.position.set(1.8, 0.08, 2.5);
    var catBed = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.14, 16), new THREE.MeshLambertMaterial({ color: 0xff9f43 })); catBed.position.set(-1.6, 0.07, 4.4);
    var catTree = new THREE.Group();
    var basePl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.3), new THREE.MeshLambertMaterial({ color: 0xdfe4ea })); basePl.position.y = 0.06;
    var catBox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.75), new THREE.MeshLambertMaterial({ color: 0xff6b81 })); catBox.position.set(-0.3, 0.44, 0);
    var post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.6, 12), new THREE.MeshLambertMaterial({ color: 0xd2b48c })); post1.position.set(0.35, 0.85, 0.2);
    var shelf1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.7), new THREE.MeshLambertMaterial({ color: 0xdfe4ea })); shelf1.position.set(0.35, 1.65, 0.2);
    catTree.add(basePl, catBox, post1, shelf1); catTree.position.set(-4.5, 0, 4.5);
    flatScene.add(dogBed, catBed, catTree);

    // Приглушаем уличный свет внутри квартиры, чтобы не было пересвета
    function setRoomLighting(inside) {
        scene.children.forEach(o => {
            if (o.isAmbientLight) o.intensity = inside ? 0.28 : 0.75;
            if (o.isDirectionalLight) o.intensity = inside ? 0.0 : 0.65;
        });
    }

    // Спавним игрока, Барсика и Шарика в квартире
    inFlat = true; parkScene.visible = false; flatScene.visible = true;
    setRoomLighting(true);
    scene.background = new THREE.Color(0x2d3436);
    playerPos.x = 0; playerPos.y = 0; playerPos.z = 1.8; yaw = Math.PI;
    flatScene.add(playerMesh);
    document.getElementById('doorBtn').innerText = '🚪 Выйти в парк';
    document.getElementById('status').innerText = '🏠 Вы дома с Барсиком и Шариком!';

    pets[0].inFlat = true; pets[0].mesh.position.set(-1.6, 0, 4.4);
    pets[1].inFlat = true; pets[1].mesh.position.set(1.8, 0, 2.5);
    flatScene.add(pets[0].mesh, pets[1].mesh, leashLine);

    // При выходе/входе переносим ТОЛЬКО того питомца, который на поводке!
    toggleDoor = function() {
        inFlat = !inFlat;
        parkScene.visible = !inFlat;
        flatScene.visible = inFlat;
        setRoomLighting(inFlat);
        scene.background = new THREE.Color(inFlat ? 0x2d3436 : 0x87ceeb);
        document.getElementById('pcBtn').style.display = 'none';

        if (inFlat) {
            playerPos.x = 0; playerPos.y = 0; playerPos.z = 4.5; yaw = 0;
            document.getElementById('doorBtn').innerText = '🚪 Выйти в парк';
            flatScene.add(playerMesh);
            if (caughtPet) {
                caughtPet.inFlat = true;
                caughtPet.mesh.position.set(1.2, 0, 4.2);
                flatScene.add(caughtPet.mesh, leashLine);
            }
        } else {
            playerPos.x = -12; playerPos.y = 0; playerPos.z = -7.5; yaw = Math.PI;
            document.getElementById('doorBtn').innerText = '🚪 Войти в подъезд';
            parkScene.add(playerMesh);
            if (caughtPet) {
                caughtPet.inFlat = false;
                caughtPet.mesh.position.set(-11, 0, -7.5);
                parkScene.add(caughtPet.mesh, leashLine);
            }
        }
    };

    // Взаимодействуем только с питомцами, которые находятся в одной локации с вами
    var baseInteract = interact;
    interact = function(action) {
        var origPets = pets.slice();
        pets = origPets.filter(p => p.inFlat === inFlat);
        baseInteract(action);
        pets = origPets;
    };
})();
