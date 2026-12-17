(function() {
    var woodM = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });

    // 1. Обеденный столик и два стула на кухне (x = 2.4, z = 4.6)
    var kTable = new THREE.Group();
    var tTop = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.95), woodM); tTop.position.y = 0.76;
    [[-0.6, -0.38], [0.6, -0.38], [-0.6, 0.38], [0.6, 0.38]].forEach(lp => {
        var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.76), woodM); leg.position.set(lp[0], 0.38, lp[1]); kTable.add(leg);
    });
    var plate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.03, 14), new THREE.MeshLambertMaterial({ color: 0xffffff })); plate.position.set(-0.25, 0.81, 0);
    var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 10), new THREE.MeshLambertMaterial({ color: 0xff6b81 })); cup.position.set(0.25, 0.86, 0.15);
    kTable.add(tTop, plate, cup);
    [-0.7, 0.7].forEach(cz => {
        var chair = new THREE.Group();
        var seat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.45), new THREE.MeshLambertMaterial({ color: 0xe67e22 })); seat.position.y = 0.45;
        var back = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.06), woodM); back.position.set(0, 0.7, cz > 0 ? 0.2 : -0.2);
        chair.add(seat, back); chair.position.set(0, 0, cz); kTable.add(chair);
    });
    kTable.position.set(2.4, 0, 4.7);
    flatScene.add(kTable);

    // 2. Детализированный телевизор на тумбе с колонками
    if (typeof tvBox !== 'undefined') flatScene.remove(tvBox);
    var tvGroup = new THREE.Group();
    var stand = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.52, 0.58), woodM); stand.position.y = 0.26;
    var shelfLine = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.04, 0.6), new THREE.MeshLambertMaterial({ color: 0x2d3436 })); shelfLine.position.y = 0.28;
    var tvLeg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.22), new THREE.MeshLambertMaterial({ color: 0x2d3436 })); tvLeg.position.y = 0.6;
    var tvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.05, 0.09), new THREE.MeshLambertMaterial({ color: 0x1e272e })); tvFrame.position.y = 1.18;
    var tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.92), new THREE.MeshBasicMaterial({ color: 0x74b9ff })); tvScreen.position.set(0, 1.18, -0.05); tvScreen.rotation.y = Math.PI;
    [-1.25, 1.25].forEach(sx => {
        var spk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 0.32), new THREE.MeshLambertMaterial({ color: 0x2f3542 })); spk.position.set(sx, 0.85, 0);
        var sub = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), new THREE.MeshBasicMaterial({ color: 0xffa502 })); sub.position.set(sx, 0.85, -0.17); sub.rotation.y = Math.PI;
        tvGroup.add(spk, sub);
    });
    tvGroup.add(stand, shelfLine, tvLeg, tvFrame, tvScreen);
    tvGroup.position.set(-3.2, 0, 3.6);
    flatScene.add(tvGroup);

    // 3. Непроницаемые (твёрдые) внутренние стены квартиры
    var flatWalls = [
        { x1: -6.0, x2: -1.1, z1: -1.75, z2: -1.25 }, // Стена ванной
        { x1: -1.45, x2: -0.95, z1: -6.0, z2: -2.8 }, // Перегородка ванной (с проходом снизу)
        { x1: 0.95, x2: 1.45, z1: -6.0, z2: -1.0 },   // Перегородка спальни
        { x1: 2.4, x2: 6.0, z1: -1.25, z2: -0.75 }    // Стена спальни (с проходом слева)
    ];

    // 4. Продуктовый магазин в городе (x = 29, z = -3)
    var grocery = new THREE.Group();
    var gBody = new THREE.Mesh(new THREE.BoxGeometry(7, 5.5, 9), new THREE.MeshLambertMaterial({ color: 0x0984e3 })); gBody.position.y = 2.75;
    var gSign = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 6.5), new THREE.MeshBasicMaterial({ color: 0xffeaa7 })); gSign.position.set(-3.6, 4.6, 0);
    var gDoor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.5, 2.2), new THREE.MeshBasicMaterial({ color: 0x81ecec })); gDoor.position.set(-3.55, 1.25, 0);
    var gAwning = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 7.2), new THREE.MeshLambertMaterial({ color: 0xff4757 })); gAwning.position.set(-4.1, 2.8, 0);
    grocery.add(gBody, gSign, gDoor, gAwning);
    grocery.position.set(29, 0, -3);
    parkScene.add(grocery);
    // Кнопка рюкзака и окна продуктового магазина / инвентаря
    var bagBtn = document.createElement('button');
    bagBtn.innerText = '🎒 Рюкзак (0)';
    bagBtn.style.cssText = 'position:absolute; top:250px; left:20px; width:120px; background:#e17055; z-index:10; padding:10px; font-size:13px;';
    bagBtn.addEventListener('touchstart', e => e.stopPropagation());
    document.body.appendChild(bagBtn);

    var gShopBtn = document.createElement('button');
    gShopBtn.innerText = '🛒 Продукты';
    gShopBtn.style.cssText = 'display:none; position:absolute; top:135px; left:50%; transform:translateX(-50%); background:#0984e3; z-index:15; padding:12px 18px; font-size:15px;';
    gShopBtn.addEventListener('touchstart', e => e.stopPropagation());
    document.body.appendChild(gShopBtn);

    var gModal = document.createElement('div');
    gModal.className = 'modal';
    gModal.innerHTML = '<h3>🛒 Продуктовый магазин</h3>' +
        '<button onclick="buyMyFood(\'🍔 Бургер\', 6)">🍔 Бургер — 6💰</button>' +
        '<button onclick="buyMyFood(\'🍕 Пицца\', 9)">🍕 Пицца — 9💰</button>' +
        '<button onclick="buyMyFood(\'🧃 Сок\', 3)">🧃 Сок — 3💰</button>' +
        '<button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
    document.body.appendChild(gModal);

    var bagModal = document.createElement('div');
    bagModal.className = 'modal';
    bagModal.innerHTML = '<h3>🎒 Мой рюкзак</h3><div id="bagList" style="margin:10px 0;font-size:14px;">Пусто (купи еду в 🛒 Продуктах)</div><button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
    document.body.appendChild(bagModal);

    [gModal, bagModal].forEach(m => m.querySelectorAll('button').forEach(b => b.addEventListener('touchstart', e => e.stopPropagation())));

    window.myBag = [];
    function refreshBag() {
        bagBtn.innerText = '🎒 Рюкзак (' + window.myBag.length + ')';
        var box = document.getElementById('bagList');
        if (window.myBag.length === 0) { box.innerHTML = 'Пусто (купи еду в 🛒 Продуктах)'; return; }
        box.innerHTML = window.myBag.map((item, idx) => '<button style="background:#2ed573;margin-top:6px;" onclick="eatMyFood(' + idx + ')">Съесть ' + item + '</button>').join('');
    }

    window.buyMyFood = function(name, price) {
        if (coins < price) { document.getElementById('status').innerText = 'Не хватает монет!'; return; }
        coins -= price; updateUI();
        window.myBag.push(name); refreshBag();
        document.getElementById('status').innerText = 'Куплено в рюкзак: ' + name;
    };

    window.eatMyFood = function(idx) {
        var item = window.myBag.splice(idx, 1)[0];
        refreshBag();
        document.getElementById('status').innerText = '😋 Вы вкусно перекусили: ' + item + '!';
    };

    gShopBtn.onclick = function() { gModal.style.display = 'block'; };
    bagBtn.onclick = function() { refreshBag(); bagModal.style.display = 'block'; };

    // Цикл проверки твёрдых стен в квартире и входа в продуктовый магазин
    function checkWallsAndGrocery() {
        requestAnimationFrame(checkWallsAndGrocery);
        if (inFlat) {
            gShopBtn.style.display = 'none';
            flatWalls.forEach(w => {
                if (playerPos.x > w.x1 && playerPos.x < w.x2 && playerPos.z > w.z1 && playerPos.z < w.z2) {
                    var dL = Math.abs(playerPos.x - w.x1), dR = Math.abs(playerPos.x - w.x2);
                    var dT = Math.abs(playerPos.z - w.z1), dB = Math.abs(playerPos.z - w.z2);
                    var m = Math.min(dL, dR, dT, dB);
                    if (m === dL) playerPos.x = w.x1;
                    else if (m === dR) playerPos.x = w.x2;
                    else if (m === dT) playerPos.z = w.z1;
                    else playerPos.z = w.z2;
                }
            });
        } else {
            var dGroc = Math.hypot(playerPos.x - 25.2, playerPos.z + 3);
            gShopBtn.style.display = dGroc < 3.2 ? 'block' : 'none';
        }
    }
    checkWallsAndGrocery();
})();
