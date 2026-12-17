(function() {
    var hasPS = false, hasPad = false, playingPS = false;

    setTimeout(function() {
        document.querySelectorAll('.modal').forEach(function(m) {
            if (m.innerHTML.indexOf('Продуктовый магазин') !== -1) {
                var closeBtn = m.querySelector('.close');
                var b1 = document.createElement('button');
                b1.style.background = '#0984e3';
                b1.innerText = '🎮 Приставка PS — 100💰';
                b1.onclick = function() {
                    if (hasPS) { document.getElementById('status').innerText = 'Приставка уже куплена!'; return; }
                    if (coins < 100) { document.getElementById('status').innerText = 'Нужно 100💰!'; return; }
                    coins -= 100; hasPS = true; updateUI();
                    psBoxMesh.visible = true;
                    b1.innerText = '✅ Приставка PS куплена';
                    document.getElementById('status').innerText = '🎮 Приставка куплена и установлена у ТВ дома!';
                };

                var b2 = document.createElement('button');
                b2.style.background = '#6c5ce7';
                b2.innerText = '🕹️ Джойстик — 20💰';
                b2.onclick = function() {
                    if (hasPad) { document.getElementById('status').innerText = 'Джойстик уже куплен!'; return; }
                    if (coins < 20) { document.getElementById('status').innerText = 'Нужно 20💰!'; return; }
                    coins -= 20; hasPad = true; updateUI();
                    b2.innerText = '✅ Джойстик куплен';
                    document.getElementById('status').innerText = '🕹️ Джойстик куплен!';
                };

                m.insertBefore(b1, closeBtn);
                m.insertBefore(b2, closeBtn);
            }
        });
    }, 500);

    var psBoxMesh = new THREE.Group();
    var psBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.28), new THREE.MeshLambertMaterial({ color: 0xf5f6fa }));
    var psCore = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.24), new THREE.MeshLambertMaterial({ color: 0x1e272e }));
    var psLed = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.015, 0.02), new THREE.MeshBasicMaterial({ color: 0x00a8ff }));
    psLed.position.set(0, 0.04, -0.13);
    psBoxMesh.add(psBody, psCore, psLed);
    psBoxMesh.position.set(-2.1, 0.56, 3.6);
    psBoxMesh.visible = false;
    flatScene.add(psBoxMesh);

    var playPsBtn = document.createElement('button');
    playPsBtn.innerText = '🎮 Играть в PS';
    playPsBtn.style.cssText = 'display:none; position:absolute; top:135px; left:50%; transform:translateX(-50%); background:#0984e3; z-index:16; padding:12px 18px; font-size:15px;';
    playPsBtn.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    document.body.appendChild(playPsBtn);

    var tvOverlay = document.createElement('div');
    tvOverlay.style.cssText = 'display:none; position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); width:295px; background:#1e272e; border:6px solid #2f3542; border-radius:16px; padding:10px; z-index:40; text-align:center; color:white; box-shadow:0 0 30px rgba(0,0,0,0.85);';
    tvOverlay.innerHTML = '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;"><span>🏎️ PS Гонки</span><span id="psScore">Счёт: 0 | Скор: 100%</span></div>' +
        '<canvas id="psCanvas" width="240" height="290" style="background:#2d3436;border-radius:8px;display:block;margin:0 auto;"></canvas>' +
        '<div style="display:flex;gap:10px;margin-top:8px;">' +
        '<button id="psLeftBtn" style="flex:1;padding:14px;font-size:20px;background:#0984e3;margin:0;">⬅️</button>' +
        '<button id="psRightBtn" style="flex:1;padding:14px;font-size:20px;background:#0984e3;margin:0;">➡️</button>' +
        '</div>' +
        '<button id="psRestartBtn" style="display:none;background:#2ed573;width:100%;margin-top:6px;padding:10px;">🔄 Играть заново</button>' +
        '<button id="exitPsBtn" style="background:#ff4757;width:100%;margin-top:6px;padding:9px;">Выключить ТВ</button>';
    document.body.appendChild(tvOverlay);

    var canvas = document.getElementById('psCanvas');
    var ctx = canvas.getContext('2d');
    var playerLane = 1;
    var enemies = [], psSpeed = 3.0, psScore = 0, psSpawnTimer = 0, psGameOver = false;

    function resetPsGame() {
        playerLane = 1;
        enemies = [];
        psSpeed = 3.0;
        psScore = 0;
        psSpawnTimer = 0;
        psGameOver = false;
        document.getElementById('psRestartBtn').style.display = 'none';
        document.getElementById('psScore').innerText = 'Счёт: 0 | Скор: 100%';
    }

    function moveLeft(e) {
        if (e) { e.stopPropagation(); e.preventDefault(); }
        if (!psGameOver && playerLane > 0) playerLane--;
    }
    function moveRight(e) {
        if (e) { e.stopPropagation(); e.preventDefault(); }
        if (!psGameOver && playerLane < 2) playerLane++;
    }

    var leftBtn = document.getElementById('psLeftBtn');
    var rightBtn = document.getElementById('psRightBtn');
    leftBtn.addEventListener('touchstart', moveLeft, { passive: false });
    leftBtn.onmousedown = moveLeft;
    rightBtn.addEventListener('touchstart', moveRight, { passive: false });
    rightBtn.onmousedown = moveRight;

    document.getElementById('psRestartBtn').addEventListener('touchstart', function(e) { e.stopPropagation(); e.preventDefault(); resetPsGame(); }, { passive: false });
    document.getElementById('psRestartBtn').onclick = resetPsGame;

    playPsBtn.onclick = function() {
        if (!hasPS || !hasPad) {
            document.getElementById('status').innerText = 'Нужны и приставка (100💰), и джойстик (20💰)!';
            return;
        }
        playingPS = true;
        playPsBtn.style.display = 'none';
        tvOverlay.style.display = 'block';
        resetPsGame();
    };

    var exitBtn = document.getElementById('exitPsBtn');
    function exitPs(e) {
        if (e) { e.stopPropagation(); e.preventDefault(); }
        playingPS = false;
        tvOverlay.style.display = 'none';
        if (psScore > 0) {
            var win = Math.floor(psScore / 2);
            if (win > 0) { coins += win; updateUI(); document.getElementById('status').innerText = '🎮 Выиграно +' + win + '💰 на PlayStation!'; }
        }
    }
    exitBtn.addEventListener('touchstart', exitPs, { passive: false });
    exitBtn.onclick = exitPs;

    function updatePsGame() {
        requestAnimationFrame(updatePsGame);

        var inApt = inFlat && document.getElementById('doorBtn') && document.getElementById('doorBtn').innerText.indexOf('подъезд') !== -1;
        if (inApt && !playingPS && Math.hypot(playerPos.x + 3.2, playerPos.z - 2.2) < 2.2) {
            playPsBtn.style.display = 'block';
        } else {
            playPsBtn.style.display = 'none';
        }

        if (!playingPS) return;

        playerPos.x = -3.2; playerPos.z = 1.6;

        ctx.fillStyle = '#2d3436';
        ctx.fillRect(0, 0, 240, 290);
        ctx.strokeStyle = '#dfe6e9';
        ctx.setLineDash([14, 14]);
        ctx.lineWidth = 2;
        [80, 160].forEach(function(lx) {
            ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 290); ctx.stroke();
        });
        ctx.setLineDash([]);

        if (!psGameOver) {
            psSpawnTimer++;
            var spawnInterval = Math.max(24, Math.round(68 * (3.0 / psSpeed)));
            if (psSpawnTimer >= spawnInterval) {
                psSpawnTimer = 0;
                var l = Math.floor(Math.random() * 3);
                var cols = ['#ff4757', '#ffa502', '#2ed573', '#a55eea'];
                enemies.push({ lane: l, y: -55, color: cols[Math.floor(Math.random() * cols.length)] });
            }

            for (var i = enemies.length - 1; i >= 0; i--) {
                var en = enemies[i];
                en.y += psSpeed;
                var ex = en.lane * 80 + 20;
                ctx.fillStyle = en.color;
                ctx.fillRect(ex, en.y, 40, 52);
                ctx.fillStyle = '#81ecec';
                ctx.fillRect(ex + 5, en.y + 32, 30, 11);

                if (en.lane === playerLane && en.y + 50 > 220 && en.y < 270) {
                    psGameOver = true;
                    document.getElementById('psRestartBtn').style.display = 'block';
                }

                if (en.y > 290) {
                    enemies.splice(i, 1);
                    psScore++;
                    psSpeed *= 1.01;
                    var pct = Math.round((psSpeed / 3.0) * 100);
                    document.getElementById('psScore').innerText = 'Счёт: ' + psScore + ' | Скор: ' + pct + '%';
                }
            }
        }

        var px = playerLane * 80 + 20;
        ctx.fillStyle = '#0984e3';
        ctx.fillRect(px, 220, 40, 52);
        ctx.fillStyle = '#ffeaa7';
        ctx.fillRect(px + 5, 228, 30, 11);

        if (psGameOver) {
            ctx.fillStyle = 'rgba(0,0,0,0.75)';
            ctx.fillRect(20, 95, 200, 85);
            ctx.fillStyle = '#ff4757';
            ctx.font = 'bold 18px sans-serif';
            ctx.fillText('💥 АВАРИЯ!', 72, 130);
            ctx.fillStyle = '#ffffff';
            ctx.font = '13px sans-serif';
            ctx.fillText('Итоговый счёт: ' + psScore, 62, 158);
        }
    }
    updatePsGame();
})();
