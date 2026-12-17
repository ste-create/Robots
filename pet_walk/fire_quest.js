(function() {
    var solidBoxes = [
        { x1: -4.5, x2: -1.5, z1: -8.0, z2: -6.0 },
        { x1: -15.8, x2: -8.2, z1: -14.8, z2: -9.2 },
        
        { x1: -22.6, x2: -13.4, z1: -32.2, z2: -25.8 }, { x1: -8.6, x2: 0.6, z1: -32.2, z2: -25.8 },
        { x1: 5.4, x2: 14.6, z1: -32.2, z2: -25.8 }, { x1: 25.8, x2: 32.2, z1: -16.6, z2: -7.4 },
        { x1: 25.8, x2: 32.2, z1: 1.4, z2: 10.6 }, { x1: -32.2, x2: -25.8, z1: 1.4, z2: 10.6 },
        { x1: -17.2, x2: -6.8, z1: 26.8, z2: 33.2 }, { x1: 0.8, x2: 11.2, z1: 26.8, z2: 33.2 },
        { x1: -33.2, x2: -32.4, z1: -17.2, z2: -6.8 },
        { x1: -33.2, x2: -24.8, z1: -17.2, z2: -16.4 },
        { x1: -33.2, x2: -24.8, z1: -7.6, z2: -6.8 },
        { x1: -25.4, x2: -24.8, z1: -17.2, z2: -13.3 },
        { x1: -25.4, x2: -24.8, z1: -10.7, z2: -6.8 }
    ];

    var myHealth = 100, myHunger = 100;
    var hud = document.getElementById('hud');
    var myCard = document.createElement('div');
    myCard.className = 'card';
    myCard.innerHTML = '<b>🧑 Я</b><br>❤️ Здоровье<div class="bar"><div id="my-hp" class="fill-f" style="width:100%;background:#ff4757"></div></div>🍔 Голод<div class="bar"><div id="my-hg" class="fill-h" style="width:100%;background:#2ed573"></div></div>';
    hud.insertBefore(myCard, hud.children[1]);

    function updateMyStats() {
        document.getElementById('my-hp').style.width = Math.max(0, myHealth) + '%';
        document.getElementById('my-hg').style.width = Math.max(0, myHunger) + '%';
    }

    var prevEat = window.eatMyFood;
    window.eatMyFood = function(idx) {
        if (prevEat) prevEat(idx);
        myHunger = Math.min(100, myHunger + 35);
        myHealth = Math.min(100, myHealth + 25);
        updateMyStats();
    };

    var prevDoor = toggleDoor;
    toggleDoor = function() {
        prevDoor();
        pets.forEach((p, idx) => {
            p.inFlat = inFlat;
            if (inFlat) {
                flatScene.add(p.mesh);
                p.mesh.position.set(idx === 0 ? -1.6 : 1.8, 0, idx === 0 ? 4.4 : 2.5);
            } else {
                parkScene.add(p.mesh);
                p.mesh.position.set(-10.5 - idx * 2.5, 0, -6.5);
            }
        });
    };

    var farShop = new THREE.Group();
    var fsMat = new THREE.MeshLambertMaterial({ color: 0xe67e22 });
    var roofMat = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    var woodMat = new THREE.MeshLambertMaterial({ color: 0x8b4513 });

    var floorIn = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 9.6), new THREE.MeshLambertMaterial({ color: 0xdfe6e9 }));
    floorIn.rotation.x = -Math.PI / 2; floorIn.position.y = 0.03;

    var backW = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.2, 10), fsMat); backW.position.set(-3.8, 3.6, 0);
    var sideW1 = new THREE.Mesh(new THREE.BoxGeometry(8, 7.2, 0.4), fsMat); sideW1.position.set(0, 3.6, -4.8);
    var sideW2 = sideW1.clone(); sideW2.position.z = 4.8;
    var frontW1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.2, 3.6), fsMat); frontW1.position.set(3.8, 3.6, -3.2);
    var frontW2 = frontW1.clone(); frontW2.position.z = 3.2;
    var topBeam = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.4, 2.8), fsMat); topBeam.position.set(3.8, 5.0, 0);
    var fsRoof = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.35, 10.4), roofMat); fsRoof.position.y = 7.35;

    var floor2A = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.25, 6.0), woodMat); floor2A.position.set(0, 3.1, -1.7);
    var floor2B = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 3.4), woodMat); floor2B.position.set(-2.5, 3.1, 3.0);

    for (var s = 0; s < 12; s++) {
        var step = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 1.5), woodMat);
        step.position.set(2.8 - s * 0.34, 0.15 + s * 0.26, 3.6);
        farShop.add(step);
    }

    var shelf1 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 4.2), woodMat); shelf1.position.set(-2.6, 1.1, -1.8);
    var shelf2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 4.2), woodMat); shelf2.position.set(-2.6, 4.3, -1.8);
    var deskIn = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 2.4), new THREE.MeshLambertMaterial({ color: 0x2ed573 })); deskIn.position.set(1.2, 0.5, -2.5);

    farShop.add(floorIn, backW, sideW1, sideW2, frontW1, frontW2, topBeam, fsRoof, floor2A, floor2B, shelf1, shelf2, deskIn);
    farShop.position.set(-29, 0, -12);
    parkScene.add(farShop);

    var fireGroup = new THREE.Group(); fireGroup.visible = false;
    var flames = [];
    for (var i = 0; i < 16; i++) {
        var fl = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 6), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff3f34 : 0xffa502 }));
        var fy = i < 8 ? 4.0 : 0.8;
        fl.position.set(-29 + (Math.random() - 0.5) * 5.5, fy, -12 + (Math.random() - 0.5) * 7.5);
        fireGroup.add(fl); flames.push(fl);
    }
    var fallRoof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.35, 5.2), new THREE.MeshLambertMaterial({ color: 0x4b4b4b }));
    fallRoof.position.set(-28.5, 3.0, -12);
    var fallSign = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, 4.2), new THREE.MeshBasicMaterial({ color: 0xffdd59 }));
    fallSign.position.set(-24.8, 4.3, -12);
    fireGroup.add(fallRoof, fallSign);
    parkScene.add(fireGroup);

    var grabBtn = document.createElement('button');
    grabBtn.innerText = '🐾 Взять животных';
    grabBtn.style.cssText = 'display:none; position:fixed; bottom:160px; left:50%; transform:translateX(-50%); background:#ff9f43; color:white; padding:15px 20px; font-size:16px; border-radius:14px; z-index:30;';
    grabBtn.addEventListener('touchstart', e => e.stopPropagation());
    document.body.appendChild(grabBtn);

    var dropBtn = document.createElement('button');
    dropBtn.innerText = '🤲 Отпустить животных';
    dropBtn.style.cssText = 'display:none; position:fixed; bottom:160px; left:50%; transform:translateX(-50%); background:#e84118; color:white; padding:15px 20px; font-size:16px; border-radius:14px; z-index:30;';
    dropBtn.addEventListener('touchstart', e => e.stopPropagation());
    document.body.appendChild(dropBtn);

    var holdBtn = document.createElement('button');
    holdBtn.innerText = '💪 Держать крышу! (3 сек)';
    holdBtn.style.cssText = 'display:none; position:fixed; bottom:160px; left:50%; transform:translateX(-50%); background:#ff3f34; color:white; padding:16px 24px; font-size:17px; border-radius:14px; z-index:30; box-shadow:0 0 20px #ff3f34;';
    document.body.appendChild(holdBtn);

    var holdBarWrap = document.createElement('div');
    holdBarWrap.style.cssText = 'display:none; position:fixed; top:135px; left:50%; transform:translateX(-50%); width:230px; height:18px; background:#2f3542; border:2px solid white; border-radius:10px; overflow:hidden; z-index:30;';
    holdBarWrap.innerHTML = '<div id="holdFill" style="width:0%;height:100%;background:#2ed573;"></div>';
    document.body.appendChild(holdBarWrap);

    var isHolding = false, wasHolding = false, holdSec = 0;
    holdBtn.addEventListener('touchstart', e => { e.stopPropagation(); e.preventDefault(); isHolding = true; wasHolding = true; holdBtn.style.background = '#ffa502'; });
    holdBtn.addEventListener('touchend', e => { e.stopPropagation(); isHolding = false; });
    holdBtn.addEventListener('mousedown', () => { isHolding = true; wasHolding = true; });
    holdBtn.addEventListener('mouseup', () => { isHolding = false; });
    window.fireStage = 0, fireRewarded = false, petsGrabbed = false, warnTimer = 0;

    function failFireMission(reason) {
        isHolding = false; wasHolding = false; holdSec = 0; petsGrabbed = false;
        window.fireStage = 2; fireGroup.visible = false;
        grabBtn.style.display = 'none'; dropBtn.style.display = 'none';
        holdBtn.style.display = 'none'; holdBarWrap.style.display = 'none';
        myHealth = 100; myHunger = 100; updateMyStats();
        inFlat = true; parkScene.visible = false; flatScene.visible = true;
        scene.background = new THREE.Color(0x2d3436);
        playerPos.x = 0; playerPos.y = 0; playerPos.z = 1.8;
        flatScene.add(playerMesh);
        pets.forEach((p, idx) => { p.inFlat = true; flatScene.add(p.mesh); p.mesh.position.set(idx === 0 ? -1.6 : 1.8, 0, idx === 0 ? 4.4 : 2.5); });
        document.getElementById('doorBtn').innerText = '🚪 Выйти в парк';
        document.getElementById('status').innerText = '💀 ' + reason + ' Вы возродились дома.';
    }

    grabBtn.onclick = function() {
        petsGrabbed = true;
        grabBtn.style.display = 'none';
        if (window.fireStage === 3) {
            window.fireStage = 4;
            document.getElementById('status').innerText = '🐌 Тяжело! Скорость снижена в 3 раза. Спускайся по лестнице!';
        } else if (window.fireStage === 7) {
            window.fireStage = 75;
            document.getElementById('status').innerText = '🏃 Выноси животных на улицу через дверь!';
        }
    };

    dropBtn.onclick = function() {
        petsGrabbed = false;
        dropBtn.style.display = 'none';
        pets.forEach((p, idx) => { p.mesh.position.set(playerPos.x - 0.8, 0.05, playerPos.z + (idx === 0 ? -0.6 : 0.6)); });
        window.fireStage = 6;
        holdSec = 0; wasHolding = false;
        fallRoof.position.y = 2.95;
        holdBtn.innerText = '💪 Держать крышу! (3 сек)';
        document.getElementById('status').innerText = '⚠️ КРЫША ОБВАЛИВАЕТСЯ! Зажми и держи 3 секунды!';
    };

    var prevOpenPC = openPC;
    openPC = function() {
        var modal = document.getElementById('questModal');
        if (window.fireStage === 0) {
            modal.innerHTML = '<h3>💻 Срочное задание (+300💰)</h3><p style="font-size:14px;">В ларьке кончился корм. Проверь ларёк и поднимись на 2-й этаж дальнего зоомагазина (-29, -12).</p><button onclick="startFireQuest()" style="background:#ff9f43;">🔥 Принять задание</button><button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
            modal.style.display = 'block'; return;
        }
        if (window.fireStage === 9 && !fireRewarded) {
            modal.innerHTML = '<h3>💻 Задание выполнено!</h3><p style="font-size:14px;">Вы спасли Барсика и Шарика из горящего магазина!</p><button onclick="claimFireReward()" style="background:#2ed573;">🎁 Забрать +300💰</button>';
            modal.style.display = 'block'; return;
        }
        prevOpenPC();
    };

    window.startFireQuest = function() { window.fireStage = 1; document.getElementById('questModal').style.display = 'none'; document.getElementById('status').innerText = '❗ Подойди к ларьку в парке!'; };
    window.claimFireReward = function() { fireRewarded = true; coins += 300; updateUI(); document.getElementById('questModal').style.display = 'none'; document.getElementById('status').innerText = '🏆 Получено +300💰 за спасение!'; };

    setInterval(() => { if (myHunger > 0) { myHunger = Math.max(0, myHunger - 1); updateMyStats(); } }, 6000);

    function getShopFloorY(x, z) {
        if (x > -32.8 && x < -25.2 && z > -16.8 && z < -7.2) {
            if (z > -9.3 && z < -7.4 && x <= -26.0 && x >= -30.4) {
                var t = (-26.0 - x) / 4.2;
                return Math.max(0.05, Math.min(3.25, t * 3.25));
            }
            if (playerPos.y >= 2.2) {
                if (z <= -9.1 || x <= -28.0) return 3.25;
            }
        }
        return null;
    }
    var lastTime = Date.now();
    function updateBuildingsAndFire() {
        requestAnimationFrame(updateBuildingsAndFire);
        var now = Date.now(), dt = (now - lastTime) / 1000; lastTime = now;
        if (inFlat) {
            grabBtn.style.display = 'none'; dropBtn.style.display = 'none';
            holdBtn.style.display = 'none'; holdBarWrap.style.display = 'none';
            return;
        }

        if (petsGrabbed && (joyX !== 0 || joyZ !== 0)) {
            var mx = (joyX * Math.cos(yaw) + joyZ * Math.sin(yaw)) * 0.13;
            var mz = (joyZ * Math.cos(yaw) - joyX * Math.sin(yaw)) * 0.13;
            playerPos.x -= mx * (2 / 3);
            playerPos.z -= mz * (2 / 3);
        }

        var shopY = getShopFloorY(playerPos.x, playerPos.z);
        if (shopY !== null && playerPos.y <= shopY + 0.25) {
            playerPos.y = shopY;
            playerVelY = 0;
            onGround = true;
        }

        solidBoxes.forEach(b => {
            if (playerPos.x > b.x1 && playerPos.x < b.x2 && playerPos.z > b.z1 && playerPos.z < b.z2) {
                var d1 = Math.abs(playerPos.x - b.x1), d2 = Math.abs(playerPos.x - b.x2);
                var d3 = Math.abs(playerPos.z - b.z1), d4 = Math.abs(playerPos.z - b.z2);
                var m = Math.min(d1, d2, d3, d4);
                if (m === d1) playerPos.x = b.x1; else if (m === d2) playerPos.x = b.x2;
                else if (m === d3) playerPos.z = b.z1; else playerPos.z = b.z2;
            }
        });

        if (petsGrabbed) {
            pets.forEach((p, idx) => {
                p.mesh.position.set(playerPos.x + (idx === 0 ? -0.55 : 0.55), playerPos.y + 0.65, playerPos.z);
            });
        }

        if (window.fireStage === 1 && Math.hypot(playerPos.x + 3, playerPos.z + 7) < 3.0) {
            window.fireStage = 2;
            document.getElementById('status').innerText = '📦 В ларьке корм кончился! Зайди в дальний магазин и поднимись на 2-й этаж!';
        }

        if (window.fireStage === 2 && playerPos.y >= 3.0 && playerPos.x < -26.0 && playerPos.x > -32.5 && Math.abs(playerPos.z + 12) < 4.5) {
            window.fireStage = 3;
            fireGroup.visible = true;
            pets.forEach((p, idx) => {
                p.inFlat = false;
                parkScene.add(p.mesh);
                p.mesh.position.set(-29.5, 3.25, -13.0 + idx * 1.4);
            });
            grabBtn.style.display = 'block';
            document.getElementById('status').innerText = '🔥 ОБВАЛ НА 2-М ЭТАЖЕ! Срочно нажми «Взять животных»!';
        }

        if (window.fireStage >= 3 && window.fireStage <= 8) {
            flames.forEach((f, idx) => { f.scale.y = 0.8 + Math.sin(now * 0.015 + idx) * 0.35; });
        }

        if (window.fireStage === 4 && playerPos.y <= 0.25 && playerPos.x > -28.0) {
            window.fireStage = 5;
            warnTimer = 4.5;
            dropBtn.style.display = 'block';
            document.getElementById('status').innerText = '⚠️ ВНИМАНИЕ! Крыша сейчас рухнет! Нажми «Отпустить животных», чтобы удержать её!';
        }

        if (window.fireStage === 5) {
            warnTimer -= dt;
            if (warnTimer <= 0) {
                failFireMission('Вы не успели отпустить животных и вас завалило крышей!');
                return;
            }
        }

        if (window.fireStage === 6) {
            holdBtn.style.display = 'block'; holdBarWrap.style.display = 'block';
            if (isHolding) {
                holdSec += dt;
                fallRoof.position.y = 1.9 + Math.sin(now * 0.05) * 0.05;
                myHealth -= 10 * dt; myHunger -= 12 * dt; updateMyStats();
                document.getElementById('holdFill').style.width = Math.min(100, (holdSec / 3) * 100) + '%';
                if (myHealth <= 0 || myHunger <= 0) { failFireMission('Кончились силы под крышей!'); return; }
                if (holdSec >= 3.0) {
                    window.fireStage = 7; isHolding = false; wasHolding = false; holdSec = 0;
                    holdBtn.style.display = 'none'; holdBarWrap.style.display = 'none';
                    fallRoof.position.set(-30.5, 0.3, -14.2); fallRoof.rotation.z = 0.45;
                    grabBtn.style.display = 'block';
                    document.getElementById('status').innerText = '✅ Крыша удержана! Нажми «Взять животных» и выноси их на улицу!';
                }
            } else {
                fallRoof.position.y -= 1.0 * dt;
                if (wasHolding || fallRoof.position.y <= 1.2) { failFireMission('Вы отпустили крышу!'); return; }
            }
        }

        if (window.fireStage === 75 && playerPos.x > -26.2) {
            petsGrabbed = false;
            pets.forEach((p, idx) => { p.mesh.position.set(-25.8, 0.05, -11.5 + idx * 1.0); });
            window.fireStage = 8; holdSec = 0; wasHolding = false; fallSign.position.y = 3.0;
            holdBtn.innerText = '💪 Держать вывеску! (3 сек)';
            document.getElementById('status').innerText = '⚠️ ВЫВЕСКА НА ВЫХОДЕ ПАДАЕТ! Зажми и держи 3 секунды!';
        }

        if (window.fireStage === 8) {
            holdBtn.style.display = 'block'; holdBarWrap.style.display = 'block';
            if (isHolding) {
                holdSec += dt;
                fallSign.position.y = 1.85 + Math.sin(now * 0.05) * 0.05;
                myHealth -= 10 * dt; myHunger -= 12 * dt; updateMyStats();
                document.getElementById('holdFill').style.width = Math.min(100, (holdSec / 3) * 100) + '%';
                if (myHealth <= 0 || myHunger <= 0) { failFireMission('Кончились силы под вывеской!'); return; }
                if (holdSec >= 3.0) {
                    window.fireStage = 9; isHolding = false; petsGrabbed = false;
                    fireGroup.visible = false; holdBtn.style.display = 'none'; holdBarWrap.style.display = 'none';
                    playerPos.x = -23.2; playerPos.z = -12;
                    pets.forEach((p, idx) => { p.mesh.position.set(-22.2, 0, -11.5 + idx * 1.2); });
                    document.getElementById('status').innerText = '🎉 Вы вынесли животных из огня! Вернись домой к ПК за +300💰!';
                }
            } else {
                fallSign.position.y -= 1.1 * dt;
                if (wasHolding || fallSign.position.y <= 1.2) { failFireMission('Вы отпустили вывеску и погибли!'); return; }
            }
        }
    }
    updateBuildingsAndFire();
})();

(function() {
    function clampThirdPersonCam() {
        requestAnimationFrame(clampThirdPersonCam);
        if (!isThirdPerson) return;
        // Если мы внутри дальнего зоомагазина — не выпускаем камеру за его стены
        if (!inFlat && playerPos.x > -32.8 && playerPos.x < -25.2 && playerPos.z > -16.8 && playerPos.z < -7.2) {
            camera.position.x = Math.max(-32.4, Math.min(-25.6, camera.position.x));
            camera.position.z = Math.max(-16.4, Math.min(-7.6, camera.position.z));
            camera.position.y = Math.max(0.6, Math.min(6.8, camera.position.y));
            camera.lookAt(playerPos.x, playerPos.y + 1.1, playerPos.z);
        }
        // Если мы внутри квартиры — тоже не выпускаем камеру за внешние стены
        if (inFlat) {
            camera.position.x = Math.max(-5.5, Math.min(5.5, camera.position.x));
            camera.position.z = Math.max(-5.5, Math.min(5.5, camera.position.z));
            camera.position.y = Math.max(0.6, Math.min(3.4, camera.position.y));
            camera.lookAt(playerPos.x, playerPos.y + 1.1, playerPos.z);
        }
    }
    clampThirdPersonCam();
})();
