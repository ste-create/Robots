(function() {
    var camBtn = document.getElementById('camBtn');
    if (camBtn) camBtn.style.display = 'none';

    // Лимит удаления камеры: от 0 (1-е лицо) до 5.5 (стандартное 3-е лицо)
    var MAX_CAM_DIST = 5.5;
    var targetCamDist = 4.5, currentCamDist = 4.5;
    var pinchStartDist = 0, pinchStartTarget = 4.5;

    renderer.domElement.addEventListener('touchstart', function(e) {
        if (e.targetTouches.length === 2) {
            pinchStartDist = Math.hypot(e.targetTouches[0].clientX - e.targetTouches[1].clientX, e.targetTouches[0].clientY - e.targetTouches[1].clientY);
            pinchStartTarget = targetCamDist;
        }
    }, { passive: true });

    renderer.domElement.addEventListener('touchmove', function(e) {
        if (e.targetTouches.length === 2 && pinchStartDist > 0) {
            var curDist = Math.hypot(e.targetTouches[0].clientX - e.targetTouches[1].clientX, e.targetTouches[0].clientY - e.targetTouches[1].clientY);
            targetCamDist = Math.max(0, Math.min(MAX_CAM_DIST, pinchStartTarget + (pinchStartDist - curDist) * 0.03));
        }
    }, { passive: true });

    renderer.domElement.addEventListener('touchend', function(e) {
        if (e.targetTouches.length < 2) pinchStartDist = 0;
    }, { passive: true });

    // Высокий прыжок на бегу
    var jBtn = document.getElementById('jumpBtn');
    var customVelY = 0, customJumping = false;
    function doJump(e) {
        if (e) { e.stopPropagation(); e.preventDefault(); }
        if (!customJumping) {
            customVelY = 0.34;
            customJumping = true;
            playerVelY = 0;
            onGround = false;
        }
    }
    if (jBtn) {
        jBtn.addEventListener('touchstart', doJump, { passive: false });
        jBtn.onclick = doJump;
    }

    // Находим сцену подъезда и добавляем перила
    var myHallScene = null;
    scene.children.forEach(function(grp) {
        if (grp.isGroup && grp.children.length > 15 && grp !== parkScene && grp !== flatScene) {
            myHallScene = grp;
            var rail = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.08, 4.5),
                new THREE.MeshLambertMaterial({ color: 0x5c3a21 })
            );
            rail.position.set(1.45, 2.35, 1.7);
            rail.rotation.x = 0.63;
            grp.add(rail);
        }
    });

    var onHall2ndFloor = false;

    // Перехватываем выход из квартиры, чтобы спавниться ровно возле двери №3 на 2-м этаже
    var prevToggleDoor = toggleDoor;
    toggleDoor = function() {
        var wasInFlat = document.getElementById('doorBtn') && document.getElementById('doorBtn').innerText.indexOf('подъезд') !== -1;
        prevToggleDoor();
        if (wasInFlat) {
            onHall2ndFloor = true;
            playerPos.x = -1.5;
            playerPos.y = 3.25;
            playerPos.z = -3.4;
            yaw = 0;
            pets.forEach(function(p, idx) {
                if (myHallScene) myHallScene.add(p.mesh);
                p.mesh.visible = true;
                p.mesh.position.set(-0.5 + idx * 0.8, 3.25, -3.2);
            });
        }
    };

    var origRender = renderer.render.bind(renderer);
    renderer.render = function(sc, cam) {
        currentCamDist += (targetCamDist - currentCamDist) * 0.22;
        isThirdPerson = currentCamDist > 0.85;
        playerMesh.visible = isThirdPerson;

        var inHallNow = document.getElementById('doorBtn') && document.getElementById('doorBtn').innerText.indexOf('улицу') !== -1;
        var hallFloorY = 0;

        if (inHallNow) {
            var pcB = document.getElementById('pcBtn');
            if (pcB) pcB.style.display = 'none';

            // Защита от захода под лестницу сбоку на 1-м этаже
            if (!onHall2ndFloor && playerPos.z > -0.4 && playerPos.z < 3.4 && playerPos.y < 2.2 && playerPos.x > 1.15 && playerPos.x < 1.45) {
                playerPos.x = 1.15;
            }

            // Площадка 2-го этажа (z <= -0.5) без невидимых стен перед дверью
            if (playerPos.z <= -0.5 && (onHall2ndFloor || playerPos.x >= 1.3)) {
                onHall2ndFloor = true;
                hallFloorY = 3.25;
            } else if (playerPos.x >= 1.3 && playerPos.z > -0.5 && playerPos.z <= 4.1) {
                onHall2ndFloor = false;
                hallFloorY = Math.max(0, Math.min(3.25, ((4.0 - playerPos.z) / 4.5) * 3.25));
            } else {
                // Бортик ровно по краю балкона 2-го этажа (z = -0.55)
                if (onHall2ndFloor && playerPos.z > -0.55 && playerPos.x < 1.3) {
                    playerPos.z = -0.55;
                    hallFloorY = 3.25;
                } else {
                    onHall2ndFloor = false;
                    hallFloorY = 0;
                }
            }

            if (!customJumping) playerPos.y = hallFloorY;

            // Следим, чтобы оба питомца в подъезде оставались видимыми и на нужном этаже
            pets.forEach(function(p) {
                if (myHallScene && p.mesh.parent !== myHallScene) myHallScene.add(p.mesh);
                p.mesh.visible = true;
                if (p.mesh.position.z <= -0.5) p.mesh.position.y = 3.25;
            });
        } else {
            onHall2ndFloor = false;
        }

        if (customJumping) {
            playerVelY = 0;
            playerPos.y += customVelY;
            customVelY -= 0.014;

            var groundH = inHallNow ? hallFloorY : (inFlat ? 0 : getTerrainY(playerPos.x, playerPos.z));
            if (!inFlat && !inHallNow && Math.abs(playerPos.x - bridgeX) < 1.1 && Math.abs(playerPos.z - riverZ) < riverW / 2 + 0.8) groundH = 0.24;

            if (playerPos.y <= groundH) {
                playerPos.y = groundH;
                customVelY = 0;
                customJumping = false;
                onGround = true;
            }
        }
        playerMesh.position.y = playerPos.y;

        if (!isThirdPerson) {
            cam.position.set(playerPos.x, playerPos.y + 1.5, playerPos.z);
            cam.rotation.order = 'YXZ';
            cam.rotation.y = yaw;
            cam.rotation.x = pitch;
        } else {
            cam.position.set(
                playerPos.x + Math.sin(yaw) * Math.cos(pitch) * currentCamDist,
                playerPos.y + 1.5 - Math.sin(pitch) * currentCamDist,
                playerPos.z + Math.cos(yaw) * Math.cos(pitch) * currentCamDist
            );
            if (inHallNow) {
                cam.position.x = Math.max(-3.6, Math.min(3.6, cam.position.x));
                cam.position.z = Math.max(-4.6, Math.min(4.6, cam.position.z));
                cam.position.y = Math.max(0.5, Math.min(6.4, cam.position.y));
            }
            cam.lookAt(playerPos.x, playerPos.y + 1.1, playerPos.z);
        }

        origRender(sc, cam);
    };
})();
