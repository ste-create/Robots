(function() {
    var timeOfDay = 0.25; // 0.0 = полночь, 0.25 = утро, 0.5 = полдень, 0.75 = вечер

    var lampBulbs = [], lampLights = [];
    var poleMat = new THREE.MeshLambertMaterial({ color: 0x2f3542 });
    var lampPositions = [
        [-5, 2], [2, 2], [8, 2], [-5, 11], [6, 11],
        [-10, -5], [5, -5], [-17, -17], [17, -17], [-17, 17], [17, 17]
    ];

    lampPositions.forEach(function(pos, idx) {
        var ty = getTerrainY(pos[0], pos[1]);
        var grp = new THREE.Group();
        var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 8), poleMat);
        pole.position.y = 1.8;
        var cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 8), poleMat);
        cap.position.y = 3.7;
        var bulbMat = new THREE.MeshBasicMaterial({ color: 0xdfe6e9 });
        var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), bulbMat);
        bulb.position.y = 3.52;
        grp.add(pole, cap, bulb);
        grp.position.set(pos[0], ty, pos[1]);
        parkScene.add(grp);
        lampBulbs.push(bulbMat);

        if (idx % 2 === 0) {
            var pl = new THREE.PointLight(0xffdd59, 0, 16);
            pl.position.set(pos[0], ty + 3.4, pos[1]);
            parkScene.add(pl);
            lampLights.push(pl);
        }
    });

    var sunSphere = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff200 }));
    var moonSphere = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 12), new THREE.MeshBasicMaterial({ color: 0xf5f6fa }));
    parkScene.add(sunSphere, moonSphere);

    var timeBtn = document.createElement('button');
    timeBtn.innerText = '☀️ День';
    timeBtn.style.cssText = 'position:absolute; top:298px; left:20px; width:120px; background:#34495e; z-index:10; padding:9px; font-size:13px;';
    timeBtn.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    timeBtn.onclick = function() {
        timeOfDay = (timeOfDay > 0.2 && timeOfDay < 0.8) ? 0.0 : 0.48;
        document.getElementById('status').innerText = timeOfDay === 0.0 ? '🌙 Наступила ночь! Зажглись фонари.' : '☀️ Наступил солнечный день!';
    };
    document.body.appendChild(timeBtn);

    var skyDay = new THREE.Color(0x87ceeb);
    var skySunset = new THREE.Color(0xff7f50);
    var skyNight = new THREE.Color(0x090d1a);
    var curSky = new THREE.Color();

    var lastT = Date.now();
    function updateDayNight() {
        requestAnimationFrame(updateDayNight);
        var now = Date.now(), dt = (now - lastT) / 1000;
        lastT = now;

        timeOfDay = (timeOfDay + dt / 150) % 1;
        var angle = (timeOfDay - 0.25) * Math.PI * 2;
        var sunY = Math.sin(angle);

        sunSphere.position.set(Math.cos(angle) * 45, sunY * 45, -25);
        moonSphere.position.set(-Math.cos(angle) * 45, -sunY * 45, -25);
        sunSphere.visible = sunY > -0.1;
        moonSphere.visible = sunY < 0.1;

        var isNight = sunY < 0.05;
        timeBtn.innerText = isNight ? '🌙 Ночь' : '☀️ День';

        var lampOn = sunY < 0.12;
        lampBulbs.forEach(function(m) { m.color.setHex(lampOn ? 0xffeaa7 : 0x7f8fa6); });
        lampLights.forEach(function(l) { l.intensity = lampOn ? 1.4 : 0; });

        var inHallNow = document.getElementById('doorBtn') && document.getElementById('doorBtn').innerText.indexOf('улицу') !== -1;

        // Выключаем свет квартиры и подъезда, когда мы на улице, чтобы они не засвечивали ночь
        flatScene.children.forEach(function(o) { if (o.isLight) o.visible = inFlat; });
        scene.children.forEach(function(grp) {
            if (grp.isGroup && grp !== parkScene && grp !== flatScene) {
                grp.children.forEach(function(o) { if (o.isLight) o.visible = inHallNow; });
            }
        });

        if (!inFlat && !inHallNow) {
            if (sunY >= 0.2) {
                curSky.copy(skyDay);
            } else if (sunY > -0.2) {
                var t = (sunY + 0.2) / 0.4;
                if (t < 0.5) curSky.copy(skyNight).lerp(skySunset, t * 2);
                else curSky.copy(skySunset).lerp(skyDay, (t - 0.5) * 2);
            } else {
                curSky.copy(skyNight);
            }
            scene.background = curSky;

            // Ночью делаем настоящее затемнение (0.09), а солнце выключаем (0)
            var amb = sunY <= -0.1 ? 0.09 : Math.max(0.09, 0.42 + sunY * 0.35);
            var dir = sunY <= 0 ? 0.0 : Math.min(0.68, sunY * 0.7);
            scene.children.forEach(function(o) {
                if (o.isAmbientLight) o.intensity = amb;
                if (o.isDirectionalLight) o.intensity = dir;
            });
        } else {
            // Внутри квартиры или подъезда всегда светло
            scene.children.forEach(function(o) {
                if (o.isAmbientLight) o.intensity = 0.65;
                if (o.isDirectionalLight) o.intensity = 0.0;
            });
        }
    }
    updateDayNight();
})();
