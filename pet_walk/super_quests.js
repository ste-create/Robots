(function() {
    var sqStage = 0; // 0: не взят, 1: идём в продуктовый (ограбление), 2: догоняем вора, 3: сдаём кассу, 4: готов ночной квест, 5: ищем котёнка ночью, 6: несём котёнка домой, 7: всё пройдено
    var thiefGroup = null, thiefAngle = 0, hasCashBox = false;
    var lostKitten = null, carryingKitten = false;

    var sqBtn = document.createElement('button');
    sqBtn.style.cssText = 'display:none; position:fixed; bottom:160px; left:50%; transform:translateX(-50%); background:#ff4757; color:white; padding:15px 22px; font-size:16px; border-radius:14px; z-index:30;';
    sqBtn.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    document.body.appendChild(sqBtn);

    // Создаём 3D-грабителя с мешком денег
    thiefGroup = new THREE.Group();
    var tBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.72), new THREE.MeshLambertMaterial({ color: 0x1e272e })); tBody.position.y = 0.85;
    var tHead = new THREE.Mesh(new THREE.SphereGeometry(0.25), new THREE.MeshLambertMaterial({ color: 0xffccaa })); tHead.position.y = 1.45;
    var tMask = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14), new THREE.MeshBasicMaterial({ color: 0x000000 })); tMask.position.y = 1.48;
    var tBag = new THREE.Mesh(new THREE.SphereGeometry(0.32), new THREE.MeshLambertMaterial({ color: 0xf1c40f })); tBag.position.set(0, 0.9, -0.35);
    thiefGroup.add(tBody, tHead, tMask, tBag);
    thiefGroup.visible = false;
    parkScene.add(thiefGroup);

    // Создаём 3D-потерянного котёнка со светящимся зелёным ошейником
    lostKitten = new THREE.Group();
    var kMat = new THREE.MeshLambertMaterial({ color: 0xff7f50 });
    var kb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.52), kMat); kb.position.y = 0.28;
    var kh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.3), kMat); kh.position.set(0, 0.52, 0.28);
    var kCol = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.08, 0.33), new THREE.MeshBasicMaterial({ color: 0x2ed573 })); kCol.position.set(0, 0.42, 0.22);
    lostKitten.add(kb, kh, kCol);
    lostKitten.visible = false;
    parkScene.add(lostKitten);

    // Перехватываем ПК: после пожара выдаём новые суперзадания
    var prevPC = openPC;
    openPC = function() {
        var modal = document.getElementById('questModal');
        if (typeof window.fireStage !== 'undefined' && window.fireStage >= 9) {
            if (sqStage === 0) {
                modal.innerHTML = '<h3>🚨 Суперзадание №2 (+400💰)</h3><p style="font-size:14px;">В продуктовом магазине (29, -3) сработала сигнализация! Зайди внутрь и останови грабителя!</p><button onclick="startSuperQuest(1)" style="background:#ff4757;">🚨 Принять (+400💰)</button><button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
                modal.style.display = 'block'; return;
            }
            if (sqStage === 3) {
                modal.innerHTML = '<h3>🚨 Вор пойман!</h3><p style="font-size:14px;">Касса возвращена в продуктовый магазин!</p><button onclick="claimSuperQuest(400, 4)" style="background:#2ed573;">🎁 Забрать +400💰</button>';
                modal.style.display = 'block'; return;
            }
            if (sqStage === 4) {
                modal.innerHTML = '<h3>🌙 Суперзадание №3 (+500💰)</h3><p style="font-size:14px;">Ночью в парке потерялся малыш-котёнок со светящимся ошейником. Дождись ночи, найди его и принеси домой!</p><button onclick="startSuperQuest(5)" style="background:#8e44ad;">🌙 Принять (+500💰)</button><button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
                modal.style.display = 'block'; return;
            }
            if (sqStage === 6) {
                modal.innerHTML = '<h3>🌙 Котёнок спасён!</h3><p style="font-size:14px;">Вы нашли котёнка в темноте и принесли в тепло!</p><button onclick="claimSuperQuest(500, 7)" style="background:#2ed573;">🎁 Забрать +500💰</button>';
                modal.style.display = 'block'; return;
            }
        }
        prevPC();
    };
    window.startSuperQuest = function(st) {
        sqStage = st;
        document.getElementById('questModal').style.display = 'none';
        if (st === 1) document.getElementById('status').innerText = '🚨 Беги в продуктовый магазин (x: 29, z: -3)!';
        if (st === 5) {
            lostKitten.visible = true;
            lostKitten.position.set(-7.5, getTerrainY(-7.5, 11.5), 11.5);
            document.getElementById('status').innerText = '🌙 Включи ночь (кнопка ☀️/🌙) и найди котёнка у дальних ёлок в парке!';
        }
    };

    window.claimSuperQuest = function(rew, nextSt) {
        coins += rew; updateUI(); sqStage = nextSt;
        document.getElementById('questModal').style.display = 'none';
        document.getElementById('status').innerText = '🏆 Супернаграда +' + rew + '💰 получена!';
    };

    sqBtn.onclick = function() {
        if (sqStage === 2) {
            thiefGroup.visible = false;
            hasCashBox = true;
            sqStage = 25;
            sqBtn.style.display = 'none';
            document.getElementById('status').innerText = '💼 Мешок с кассой у тебя! Отнеси его обратно в продуктовый магазин!';
        } else if (sqStage === 5) {
            carryingKitten = true;
            sqStage = 55;
            sqBtn.style.display = 'none';
            document.getElementById('status').innerText = '🐈 Котёнок на руках! Отнеси его в квартиру №3!';
        }
    };

    function updateSuperQuests() {
        requestAnimationFrame(updateSuperQuests);
        var timeBtn = Array.from(document.querySelectorAll('button')).find(function(b) { return b.innerText.indexOf('Ночь') !== -1 || b.innerText.indexOf('День') !== -1; });
        var isNightNow = timeBtn && timeBtn.innerText.indexOf('Ночь') !== -1;

        if (!inFlat) {
            // Квест 2: Заходим в продуктовый -> выбегает грабитель
            if (sqStage === 1 && playerPos.x > 25.8 && playerPos.x < 32.0 && Math.abs(playerPos.z + 3) < 4.0) {
                sqStage = 2;
                thiefGroup.visible = true;
                thiefAngle = 0;
                document.getElementById('status').innerText = '🏃 ВОР УБЕГАЕТ С КАССОЙ! Догони его по тротуару!';
            }
            if (sqStage === 2) {
                thiefAngle += 0.012;
                var tx = Math.cos(thiefAngle) * 24.5, tz = Math.sin(thiefAngle) * 24.5;
                thiefGroup.position.set(tx, 0.05, tz);
                thiefGroup.lookAt(Math.cos(thiefAngle + 0.1) * 24.5, 0.05, Math.sin(thiefAngle + 0.1) * 24.5);
                var dThief = Math.hypot(playerPos.x - tx, playerPos.z - tz);
                var dDog = Math.hypot(pets[1].mesh.position.x - tx, pets[1].mesh.position.z - tz);
                if (dThief < 2.8 || dDog < 2.5) {
                    sqBtn.innerText = '🛑 Поймать вора!';
                    sqBtn.style.display = 'block';
                } else {
                    sqBtn.style.display = 'none';
                }
            }
            if (sqStage === 25 && playerPos.x > 26.2 && playerPos.x < 31.8 && Math.abs(playerPos.z + 3) < 3.5) {
                hasCashBox = false;
                sqStage = 3;
                document.getElementById('status').innerText = '✅ Касса возвращена! Вернись домой к ПК за +400💰!';
            }

            // Квест 3: Ночной поиск котёнка
            if (sqStage === 5) {
                if (!isNightNow) {
                    sqBtn.style.display = 'none';
                } else if (Math.hypot(playerPos.x - lostKitten.position.x, playerPos.z - lostKitten.position.z) < 2.6) {
                    sqBtn.innerText = '🐾 Взять котёнка';
                    sqBtn.style.display = 'block';
                } else {
                    sqBtn.style.display = 'none';
                }
            }
            if (carryingKitten) {
                lostKitten.position.set(playerPos.x, playerPos.y + 0.75, playerPos.z - 0.35);
            }
        } else {
            sqBtn.style.display = 'none';
            // Принесли котёнка в квартиру №3
            if (carryingKitten && document.getElementById('doorBtn') && document.getElementById('doorBtn').innerText.indexOf('подъезд') !== -1) {
                carryingKitten = false;
                flatScene.add(lostKitten);
                lostKitten.position.set(-1.2, 0, 4.0);
                sqStage = 6;
                document.getElementById('status').innerText = '🎉 Котёнок дома в тепле! Подойди к ПК за +500💰!';
            }
        }
    }
    updateSuperQuests();
})();
