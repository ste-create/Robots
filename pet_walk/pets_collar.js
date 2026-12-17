(function() {
    // 1. Добавляем ошейники на шею Барсику (красный) и Шарику (синий)
    pets.forEach(function(p, idx) {
        var col = idx === 0 ? 0xff3f34 : 0x1e90ff;
        var collar = new THREE.Mesh(
            new THREE.BoxGeometry(0.46, 0.1, 0.46),
            new THREE.MeshLambertMaterial({ color: col })
        );
        collar.position.set(0, 0.62, 0.34);
        var badge = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffd32a })
        );
        badge.position.set(0, 0.56, 0.56);
        p.mesh.add(collar, badge);
    });

    // 2. Объёмные 3D-поводки для обоих питомцев
    if (typeof leashLine !== 'undefined') leashLine.visible = false;
    var dualLeash = false;
    var leashCyls = [0xff3f34, 0x1e90ff].map(function(c) {
        var cyl = new THREE.Mesh(
            new THREE.CylinderGeometry(0.032, 0.032, 1, 8),
            new THREE.MeshLambertMaterial({ color: c })
        );
        cyl.visible = false;
        scene.add(cyl);
        return cyl;
    });

    // 3. Кнопка «Поймать» теперь берёт сразу двоих
    var origRelease = releaseLeash;
    releaseLeash = function() {
        dualLeash = false;
        leashCyls.forEach(function(c) { c.visible = false; });
        origRelease();
    };

    toggleLeash = function() {
        if (dualLeash || caughtPet) {
            document.getElementById('status').innerText = 'Вы отпустили Барсика и Шарика';
            releaseLeash();
            return;
        }
        var near = pets.some(function(p) {
            return !p.runningCourse && Math.hypot(playerPos.x - p.mesh.position.x, playerPos.z - p.mesh.position.z) < 4.0;
        });
        if (near) {
            dualLeash = true;
            caughtPet = pets[0];
            leashLine.visible = false;
            leashCyls.forEach(function(c) { c.visible = true; });
            document.getElementById('leashBtn').innerText = '🔓 Отпустить';
            document.getElementById('leashBtn').style.background = '#ff4757';
            document.getElementById('status').innerText = '🪢 Барсик и Шарик на поводке!';
        } else {
            document.getElementById('status').innerText = 'Подойди ближе к питомцам!';
        }
    };

    var upVec = new THREE.Vector3(0, 1, 0);
    function updateDualLeash() {
        requestAnimationFrame(updateDualLeash);
        if (!dualLeash) return;
        leashLine.visible = false;

        pets.forEach(function(p, idx) {
            if (p.runningCourse) return;
            var side = idx === 0 ? -0.65 : 0.65;
            var tx = playerPos.x + side, tz = playerPos.z;
            var dx = tx - p.mesh.position.x, dz = tz - p.mesh.position.z;
            var dist = Math.hypot(dx, dz);
            if (dist > 1.1) {
                p.mesh.position.x += (dx / dist) * 0.13;
                p.mesh.position.z += (dz / dist) * 0.13;
                p.mesh.lookAt(playerPos.x, p.mesh.position.y, playerPos.z);
            }
            p.mesh.position.y = playerPos.y;

            // Обновляем 3D-цилиндр поводка от руки игрока до ошейника питомца
            var p1 = new THREE.Vector3(playerPos.x + (idx === 0 ? -0.25 : 0.25), playerPos.y + 0.9, playerPos.z);
            var p2 = new THREE.Vector3(p.mesh.position.x, p.mesh.position.y + 0.62, p.mesh.position.z);
            var len = p1.distanceTo(p2);
            var cyl = leashCyls[idx];
            cyl.visible = true;
            cyl.scale.set(1, len, 1);
            cyl.position.copy(p1).lerp(p2, 0.5);
            cyl.quaternion.setFromUnitVectors(upVec, p2.clone().sub(p1).normalize());
        });
    }
    updateDualLeash();
})();
