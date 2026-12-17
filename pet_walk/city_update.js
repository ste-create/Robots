(function() {
    var tasks = [
        { desc: 'Покорми уточек хлебными крошками в парке!', reward: 20, done: false },
        { desc: 'Погладь Барсика или Шарика!', reward: 15, done: false },
        { desc: 'Купи любую еду в продуктовом магазине!', reward: 25, done: false },
        { desc: 'Выполни команду с питомцем!', reward: 20, done: false }
    ];
    var curTask = 0;

    // Отслеживаем реальное выполнение действий для заданий
    var prevThrow = throwCrumbs;
    throwCrumbs = function() {
        var before = crumbs;
        prevThrow();
        if (crumbs < before && curTask === 0) tasks[0].done = true;
    };

    var prevInteract = interact;
    interact = function(action) {
        prevInteract(action);
        if (action === 'pet' && curTask === 1) tasks[1].done = true;
        if (action === 'train' && curTask === 3) tasks[3].done = true;
    };

    var prevBuyFood = window.buyMyFood;
    window.buyMyFood = function(name, price) {
        var len = window.myBag.length;
        prevBuyFood(name, price);
        if (window.myBag.length > len && curTask === 2) tasks[2].done = true;
    };

    // Обновляем окно компьютера: пока задание не сделано, кнопка заблокирована
    openPC = function() {
        var modal = document.getElementById('questModal');
        if (curTask >= tasks.length) {
            modal.innerHTML = '<h3>💻 Задания на ПК</h3><p style="font-size:14px;">🎉 Все задания выполнены!</p><button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
        } else {
            var t = tasks[curTask];
            var btnHtml = t.done
                ? '<button onclick="claimQuest()" style="background:#2ed573;">🎁 Забрать награду (+' + t.reward + '💰)</button>'
                : '<button disabled style="background:#636e72;opacity:0.7;">⏳ Сначала выполни задание</button>';
            modal.innerHTML = '<h3>💻 Задание #' + (curTask + 1) + '</h3><p style="font-size:14px;">' + t.desc + '</p>' + btnHtml + '<button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
        }
        modal.style.display = 'block';
    };

    claimQuest = function() {
        if (curTask < tasks.length && tasks[curTask].done) {
            coins += tasks[curTask].reward;
            updateUI();
            curTask++;
            document.getElementById('questModal').style.display = 'none';
            document.getElementById('status').innerText = '💻 Задание зачтено! Награда получена';
        }
    };
    // Удаляем старые простые машины и прохожих
    cars.forEach(c => parkScene.remove(c.mesh));
    cars.length = 0;
    peds.forEach(p => parkScene.remove(p.mesh));
    peds.length = 0;

    // 1. Детализированные 3D-машины (кузов, стёкла, фары, стоп-сигналы, колёса с дисками, зеркала)
    var wheelM = new THREE.MeshLambertMaterial({ color: 0x1e272e });
    var rimM = new THREE.MeshLambertMaterial({ color: 0xdcdde1 });
    var headLightM = new THREE.MeshBasicMaterial({ color: 0xfff200 });
    var tailLightM = new THREE.MeshBasicMaterial({ color: 0xff3f34 });
    var glassM = new THREE.MeshLambertMaterial({ color: 0x48dbfb });

    [0xff4757, 0x1e90ff, 0xffd32a, 0x2ed573].forEach((col, i) => {
        var cg = new THREE.Group();
        var bodyM = new THREE.MeshLambertMaterial({ color: col });

        var chassis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 2.9), bodyM); chassis.position.y = 0.48;
        var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.46, 1.5), bodyM); cabin.position.set(0, 0.96, -0.1);
        var windshield = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.38, 1.54), glassM); windshield.position.set(0, 0.95, -0.1);
        var sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.36, 1.25), glassM); sideGlass.position.set(0, 0.95, -0.1);
        var grille = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.06), wheelM); grille.position.set(0, 0.45, 1.46);
        cg.add(chassis, cabin, windshield, sideGlass, grille);

        // Фары спереди, стоп-сигналы сзади и боковые зеркала
        [-0.52, 0.52].forEach(lx => {
            var hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.06), headLightM); hl.position.set(lx, 0.52, 1.46);
            var tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.06), tailLightM); tl.position.set(lx, 0.54, -1.46);
            var mir = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.12), bodyM); mir.position.set(lx * 1.5, 0.78, 0.45);
            cg.add(hl, tl, mir);
        });

        // 4 колеса с серебристыми дисками
        [[-0.78, 0.9], [0.78, 0.9], [-0.78, -0.9], [0.78, -0.9]].forEach(wp => {
            var tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 14), wheelM); tire.rotation.z = Math.PI / 2; tire.position.set(wp[0], 0.28, wp[1]);
            var rim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 10), rimM); rim.rotation.z = Math.PI / 2; rim.position.set(wp[0], 0.28, wp[1]);
            cg.add(tire, rim);
        });

        parkScene.add(cg);
        cars.push({ mesh: cg, progress: i * 0.25, speed: 0.0014 });
    });

    // 2. Детализированные 3D-прохожие (ноги, куртка, руки, голова, причёска и глаза)
    var pantsM = new THREE.MeshLambertMaterial({ color: 0x2f3542 });
    var hairColors = [0x2f3640, 0x8c7ae6, 0xe1b12c, 0x6f4e37];
    var shirtColors = [0x9b59b6, 0x00cec9, 0xe84393, 0xfdcb6e];

    shirtColors.forEach((col, i) => {
        var pg = new THREE.Group();
        var legL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.58), pantsM); legL.position.set(-0.12, 0.29, 0);
        var legR = legL.clone(); legR.position.x = 0.12;
        var body = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.26, 0.65), new THREE.MeshLambertMaterial({ color: col })); body.position.y = 0.88;
        var armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.52), skinMat); armL.position.set(-0.31, 0.9, 0);
        var armR = armL.clone(); armR.position.x = 0.31;
        var head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), skinMat); head.position.y = 1.44;
        var hair = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshLambertMaterial({ color: hairColors[i] }));
        hair.position.set(0, 1.47, -0.02);

        [-0.08, 0.08].forEach(ex => {
            var eye = new THREE.Mesh(new THREE.SphereGeometry(0.028), wheelM); eye.position.set(ex, 1.46, 0.22);
            pg.add(eye);
        });

        pg.add(legL, legR, body, armL, armR, head, hair);
        parkScene.add(pg);
        peds.push({ mesh: pg, legL: legL, legR: legR, armL: armL, armR: armR, side: i, offset: -12 + i * 6, dir: i % 2 === 0 ? 1 : -1 });
    });

    // Анимация шага руками и ногами у прохожих
    function animatePedSteps() {
        requestAnimationFrame(animatePedSteps);
        if (inFlat) return;
        var t = Date.now() * 0.008;
        peds.forEach(p => {
            if (p.legL) {
                var sw = Math.sin(t) * 0.45;
                p.legL.rotation.x = sw; p.legR.rotation.x = -sw;
                p.armL.rotation.x = -sw; p.armR.rotation.x = sw;
            }
        });
    }
    animatePedSteps();
})();
