(function() {
    function makePix(fn) {
        var c = document.createElement('canvas'); c.width = 16; c.height = 16;
        fn(c.getContext('2d'));
        var t = new THREE.CanvasTexture(c);
        t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
        return t;
    }

    var tLeaf = makePix(function(ctx) {
        for (var i = 0; i < 256; i++) {
            var hole = (i * 13) % 7 === 0, s = ((i * 5) % 4) * 10;
            ctx.fillStyle = hole ? '#1e4d1b' : 'rgb(' + (38 + s) + ',' + (125 + s) + ',' + (32 + s) + ')';
            ctx.fillRect(i % 16, Math.floor(i / 16), 1, 1);
        }
    });
    var tCobble = makePix(function(ctx) {
        for (var i = 0; i < 256; i++) {
            var x = i % 16, y = Math.floor(i / 16), line = (x % 5 === 0 && y % 3 === 0) || (y % 4 === 0 && x % 2 === 0);
            ctx.fillStyle = line ? '#57606f' : '#95a5a6'; ctx.fillRect(x, y, 1, 1);
        }
    });
    var tGlass = makePix(function(ctx) {
        for (var i = 0; i < 256; i++) {
            var x = i % 16, y = Math.floor(i / 16), edge = (x === 0 || x === 15 || y === 0 || y === 15) || (x + y === 5);
            ctx.fillStyle = edge ? '#dff9fb' : '#7ed6df'; ctx.fillRect(x, y, 1, 1);
        }
    });
    var tGold = makePix(function(ctx) {
        for (var i = 0; i < 256; i++) {
            var x = i % 16, y = Math.floor(i / 16), gem = ((x === 3 || x === 4 || x === 11) && (y === 4 || y === 11)), s = ((i * 5) % 5) * 9;
            ctx.fillStyle = gem ? '#f9ca24' : 'rgb(' + (115 + s) + ',' + (115 + s) + ',' + (120 + s) + ')'; ctx.fillRect(x, y, 1, 1);
        }
    });
    var allItems = [
        { id: 0, icon: '🟩', name: 'Дёрн', mat: null, time: 0.55 },
        { id: 1, icon: '🟫', name: 'Земля', mat: null, time: 0.5 },
        { id: 2, icon: '🪨', name: 'Камень', mat: null, time: 1.35 },
        { id: 3, icon: '🪵', name: 'Доски', mat: null, time: 0.85 },
        { id: 4, icon: '🌲', name: 'Бревно', mat: null, time: 0.95 },
        { id: 5, icon: '🧱', name: 'Кирпич', mat: null, time: 1.5 },
        { id: 6, icon: '🟨', name: 'Песок', mat: null, time: 0.45 },
        { id: 7, icon: '💎', name: 'Алмазная руда', mat: null, time: 1.8 },
        { id: 8, icon: '🌿', name: 'Листва дуба', mat: new THREE.MeshLambertMaterial({ map: tLeaf }), time: 0.25 },
        { id: 9, icon: '🧱', name: 'Булыжник', mat: new THREE.MeshLambertMaterial({ map: tCobble }), time: 1.2 },
        { id: 10, icon: '🪟', name: 'Стекло', mat: new THREE.MeshLambertMaterial({ map: tGlass, transparent: true, opacity: 0.65 }), time: 0.35 },
        { id: 11, icon: '🪙', name: 'Золотая руда', mat: new THREE.MeshLambertMaterial({ map: tGold }), time: 1.6 }
    ];

    window.mcExtraMats = { 8: allItems[8].mat, 9: allItems[9].mat, 10: allItems[10].mat, 11: allItems[11].mat };
    window.mcExtraTimes = { 8: 0.25, 9: 1.2, 10: 0.35, 11: 1.6 };
    window.mcHotbarMap = [0, 1, 2, 3, 4, 5, 6, 7]; // 8 слотов + 9-й кнопка инвентаря
    window.mcExtraCounts = { 8: 0, 9: 0, 10: 0, 11: 0 };

    // Окно инвентаря (как в Minecraft PE)
    var invModal = document.createElement('div');
    invModal.style.cssText = 'display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); width:275px; background:#c6c6c6; border:4px solid #373737; box-shadow:inset 3px 3px 0 #ffffff, 0 0 25px rgba(0,0,0,0.85); padding:10px; z-index:80; color:#2f3542; font-family:sans-serif;';
    invModal.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
        '<b style="font-size:14px;">🎒 Инвентарь (выбери блок)</b>' +
        '<button id="closeMcInv" style="background:#ff4757;color:white;border:2px solid #373737;padding:3px 8px;margin:0;font-size:12px;">✖</button>' +
        '</div><div id="mcInvGrid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;"></div>' +
        '<div style="font-size:11px;margin-top:8px;color:#57606f;text-align:center;">Нажми на блок, чтобы взять его в активный слот</div>';
    document.body.appendChild(invModal);
    invModal.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    document.getElementById('closeMcInv').onclick = function() { invModal.style.display = 'none'; };
    var activeSlotIdx = 0;

    function refreshHotbarVisuals() {
        var slots = document.querySelectorAll('.mc-slot');
        for (var i = 0; i < 8; i++) {
            var bId = window.mcHotbarMap[i];
            var item = allItems[bId];
            if (slots[i] && item) {
                var cntEl = document.getElementById('mcCnt' + i);
                var cntTxt = cntEl ? cntEl.innerText : '';
                slots[i].innerHTML = item.icon + '<span id="mcCnt' + i + '" style="position:absolute;bottom:0;right:1px;font-size:9px;color:white;font-weight:bold;text-shadow:1px 1px 0 black;">' + cntTxt + '</span>';
            }
        }
        if (slots[8]) {
            slots[8].innerHTML = '🎒';
            slots[8].style.background = '#57606f';
        }
    }

    function openMcInventory() {
        var grid = document.getElementById('mcInvGrid');
        grid.innerHTML = '';
        allItems.forEach(function(it) {
            var cell = document.createElement('div');
            cell.style.cssText = 'background:#8b8b8b;border:2px solid #373737;box-shadow:inset 2px 2px 0 #555;padding:6px 2px;text-align:center;cursor:pointer;';
            cell.innerHTML = '<div style="font-size:20px;">' + it.icon + '</div><div style="font-size:10px;color:white;text-shadow:1px 1px 0 black;margin-top:2px;">' + it.name + '</div>';
            cell.onclick = function() {
                window.mcHotbarMap[activeSlotIdx] = it.id;
                refreshHotbarVisuals();
                invModal.style.display = 'none';
            };
            grid.appendChild(cell);
        });
        invModal.style.display = 'block';
    }

    setTimeout(function() {
        var slots = document.querySelectorAll('.mc-slot');
        if (slots.length >= 9) {
            refreshHotbarVisuals();
            slots.forEach(function(s, idx) {
                if (idx < 8) {
                    var origClick = s.onclick;
                    s.onclick = function() {
                        activeSlotIdx = idx;
                        if (origClick) origClick();
                    };
                } else {
                    s.onclick = function() { openMcInventory(); };
                }
            });
        }
    }, 600);
})();

(function() {
    var s8 = document.querySelector('.mc-slot[data-s="8"]');
    if (!s8) return;
    function triggerInv(e) {
        
        e.preventDefault();
        var grid = document.getElementById('mcInvGrid');
        if (grid) {
            var cells = grid.children;
            if (cells.length === 0) {
                var icons = ['🟩', '🟫', '🪨', '🪵', '🌲', '🧱', '🟨', '💎', '🌿', '🧱', '🪟', '🪙'];
                var names = ['Дёрн', 'Земля', 'Камень', 'Доски', 'Бревно', 'Кирпич', 'Песок', 'Алмаз', 'Листва', 'Булыжник', 'Стекло', 'Золото'];
                icons.forEach(function(ic, idx) {
                    var c = document.createElement('div');
                    c.style.cssText = 'background:#8b8b8b;border:2px solid #373737;box-shadow:inset 2px 2px 0 #555;padding:6px 2px;text-align:center;';
                    c.innerHTML = '<div style="font-size:20px;">' + ic + '</div><div style="font-size:10px;color:white;text-shadow:1px 1px 0 black;">' + names[idx] + '</div>';
                    c.onclick = function() {
                        window.mcHotbarMap[0] = idx;
                        var s0 = document.querySelector('.mc-slot[data-s="0"]');
                        if (s0) s0.innerHTML = ic + '<span id="mcCnt0" style="position:absolute;bottom:0;right:1px;font-size:9px;color:white;font-weight:bold;"></span>';
                        s0.click();
                        grid.parentElement.style.display = 'none';
                    };
                    grid.appendChild(c);
                });
            }
            
        }
    }
    s8.addEventListener('touchstart', triggerInv, { capture: true, passive: false });
    s8.addEventListener('click', triggerInv, true);
})();
