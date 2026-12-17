(function() {
    window.mcToolLevel = 1; // 1 = рука, 2 = кирка (x2 скорость), 3 = алмазный меч
    var chestStorage = [7, 11, 3, 5, 10, 4, 2, 8, 6];

    // Кнопка быстрого крафта (Верстак) и сундука сверху
    var craftBtn = document.createElement('button');
    craftBtn.innerText = '🔨 Верстак';
    craftBtn.style.cssText = 'position:fixed; top:14px; right:105px; background:#d35400; border:2px solid #fab1a0; color:white; padding:6px 10px; font-size:12px; border-radius:6px; z-index:65; display:none;';
    craftBtn.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    document.body.appendChild(craftBtn);

    var chestBtn = document.createElement('button');
    chestBtn.innerText = '📦 Открыть сундук';
    chestBtn.style.cssText = 'position:fixed; top:52px; left:50%; transform:translateX(-50%); background:#e67e22; border:2px solid #ffeaa7; color:white; padding:8px 14px; font-size:13px; border-radius:6px; z-index:65; display:none;';
    chestBtn.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    document.body.appendChild(chestBtn);

    // Окно Верстака (Крафт)
    var craftModal = document.createElement('div');
    craftModal.style.cssText = 'display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); width:275px; background:#c6c6c6; border:4px solid #373737; box-shadow:inset 3px 3px 0 #fff, 0 0 25px rgba(0,0,0,0.85); padding:10px; z-index:85; color:#2f3542; font-family:sans-serif;';
    craftModal.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><b>🔨 Верстак (Крафт)</b><button id="closeCraft" style="background:#ff4757;color:white;border:2px solid #373737;padding:3px 8px;margin:0;font-size:12px;">✖</button></div>' +
        '<div id="craftList" style="display:flex;flex-direction:column;gap:5px;"></div>';
    document.body.appendChild(craftModal);
    craftModal.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    document.getElementById('closeCraft').onclick = function() { craftModal.style.display = 'none'; };

    // Окно Сундука
    var chestModal = document.createElement('div');
    chestModal.style.cssText = 'display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); width:275px; background:#c6c6c6; border:4px solid #373737; box-shadow:inset 3px 3px 0 #fff, 0 0 25px rgba(0,0,0,0.85); padding:10px; z-index:85; color:#2f3542; font-family:sans-serif;';
    chestModal.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><b>📦 Сундук с вещами</b><button id="closeChest" style="background:#ff4757;color:white;border:2px solid #373737;padding:3px 8px;margin:0;font-size:12px;">✖</button></div>' +
        '<div id="chestGrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;"></div>' +
        '<div style="font-size:11px;margin-top:6px;text-align:center;color:#57606f;">Нажми на предмет, чтобы забрать его в руку</div>';
    document.body.appendChild(chestModal);
    chestModal.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    document.getElementById('closeChest').onclick = function() { chestModal.style.display = 'none'; };
    var recipes = [
        { name: '🪵 Доски (x4) из 1 🌲 Бревна', needId: 4, needCnt: 1, giveId: 3, giveCnt: 4, tool: 0 },
        { name: '🪟 Стекло (x2) из 1 🟨 Песка', needId: 6, needCnt: 1, giveId: 10, giveCnt: 2, tool: 0 },
        { name: '🧱 Кирпич (x2) из 2 🟫 Земли', needId: 1, needCnt: 2, giveId: 5, giveCnt: 2, tool: 0 },
        { name: '⛏️ Каменная кирка (2 🪨 + 1 🪵)', needId: 2, needCnt: 2, giveId: -1, giveCnt: 1, tool: 2 },
        { name: '🗡️ Алмазный меч (1 💎 + 1 🪵)', needId: 7, needCnt: 1, giveId: -1, giveCnt: 1, tool: 3 }
    ];

    function giveItemToPlayer(id, cnt) {
        if (id < 0) return;
        window.mcHotbarMap[0] = id;
        var icons = ['🟩', '🟫', '🪨', '🪵', '🌲', '🧱', '🟨', '💎', '🌿', '🧱', '🪟', '🪙'];
        var s0 = document.querySelector('.mc-slot[data-s="0"]');
        if (s0) {
            s0.innerHTML = icons[id] + '<span id="mcCnt0" style="position:absolute;bottom:0;right:1px;font-size:9px;color:white;font-weight:bold;"></span>';
            s0.click();
        }
    }

    craftBtn.onclick = function() {
        var list = document.getElementById('craftList');
        list.innerHTML = '';
        recipes.forEach(function(r) {
            var b = document.createElement('button');
            b.style.cssText = 'background:#57606f;color:white;border:2px solid #373737;padding:7px;font-size:12px;margin:0;text-align:left;';
            b.innerText = r.name;
            b.onclick = function() {
                if (r.tool > 0) {
                    window.mcToolLevel = r.tool;
                    b.style.background = '#2ed573';
                    b.innerText = '✅ Создано: ' + r.name;
                } else {
                    giveItemToPlayer(r.giveId, r.giveCnt);
                    craftModal.style.display = 'none';
                }
            };
            list.appendChild(b);
        });
        craftModal.style.display = 'block';
    };

    chestBtn.onclick = function() {
        var grid = document.getElementById('chestGrid');
        grid.innerHTML = '';
        var icons = ['🟩', '🟫', '🪨', '🪵', '🌲', '🧱', '🟨', '💎', '🌿', '🧱', '🪟', '🪙'];
        var names = ['Дёрн', 'Земля', 'Камень', 'Доски', 'Бревно', 'Кирпич', 'Песок', 'Алмаз', 'Листва', 'Булыжник', 'Стекло', 'Золото'];
        [7, 11, 3, 5, 10, 4, 2, 8, 6].forEach(function(itemId, idx) {
            var c = document.createElement('div');
            c.style.cssText = 'background:#8b8b8b;border:2px solid #373737;padding:6px;text-align:center;';
            c.innerHTML = '<div style="font-size:18px;">' + icons[itemId] + '</div><div style="font-size:10px;color:white;">' + names[itemId] + '</div>';
            c.onclick = function() {
                giveItemToPlayer(itemId, 1);
                chestModal.style.display = 'none';
            };
            grid.appendChild(c);
        });
        chestModal.style.display = 'block';
    };
    var mobs = [], mobsSpawned = false, chestMesh = null, benchMesh = null;

    function createMob(type, x, z) {
        var g = new THREE.Group();
        var col = type === 'pig' ? 0xff9ff3 : (type === 'sheep' ? 0xf5f6fa : 0x2ed573);
        var body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 1.0), new THREE.MeshLambertMaterial({ color: col }));
        body.position.y = 0.55;
        var head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.MeshLambertMaterial({ color: type === 'zombie' ? 0x26de81 : col }));
        head.position.set(0, type === 'zombie' ? 1.15 : 0.75, 0.6);
        if (type === 'zombie') { body.scale.set(0.8, 1.3, 0.5); body.position.y = 0.7; }
        g.add(body, head);
        g.position.set(x, 1.5, z);
        return { mesh: g, type: type, hp: type === 'zombie' ? 4 : 2, dir: Math.random() * 6.28, hurtT: 0 };
    }

    function initWorldExtras() {
        var box = document.getElementById('mcCanvasBox');
        if (!box || !box.firstChild || mobsSpawned) return;
        // Находим сцену через существующий рендерер или добавляем элементы при первом открытии
        mobsSpawned = true;
    }

    // Встраиваемся в клик кнопки «Сломать / Ударить», чтобы бить мобов
    setTimeout(function() {
        var brk = document.getElementById('mcBreakBtn');
        if (brk) {
            brk.addEventListener('touchstart', function() {
                mobs.forEach(function(m, idx) {
                    if (m.mesh.visible && m.mesh.position.length() < 40) {
                        m.hp -= (window.mcToolLevel >= 3 ? 2 : 1);
                        m.hurtT = 10;
                        if (m.hp <= 0) {
                            m.mesh.visible = false;
                            giveItemToPlayer(m.type === 'zombie' ? 7 : 3, 1);
                        }
                    }
                });
            }, { passive: true });
        }
    }, 800);

    // Показываем кнопки Верстака и Сундука, когда открыт экран Minecraft
    setInterval(function() {
        var mcMenu = document.getElementById('mcMenuBtn');
        var isMcOpen = mcMenu && mcMenu.offsetParent !== null;
        craftBtn.style.display = isMcOpen ? 'block' : 'none';
        chestBtn.style.display = isMcOpen ? 'block' : 'none';
    }, 250);
})();
