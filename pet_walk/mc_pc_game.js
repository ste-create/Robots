(function() {
    var mcActive = false, mcMode = 'creative', isFlying = false, lastJumpTap = 0, mcHearts = 10;
    var invCounts = [0, 0, 0, 0, 0, 0, 0, 0];

    setInterval(function() {
        var modal = document.getElementById('questModal');
        if (!modal || modal.style.display === 'none' || modal.querySelector('#mcTabInjected')) return;
        var bar = document.createElement('div');
        bar.id = 'mcTabInjected';
        bar.style.cssText = 'margin-bottom:8px; padding-bottom:8px; border-bottom:1px solid #57606f;';
        var btn = document.createElement('button');
        btn.innerText = '⛏️ Играть в Minecraft (Бесплатно)';
        btn.style.cssText = 'width:100%; background:#2ed573; color:#1e272e; margin:0; padding:9px; font-size:13px;';
        btn.addEventListener('touchstart', function(e) { e.stopPropagation(); });
        btn.onclick = function() { modal.style.display = 'none'; openMinecraftPC(); };
        bar.appendChild(btn);
        modal.insertBefore(bar, modal.firstChild);
    }, 200);

    function makeTex(fn) {
        var c = document.createElement('canvas'); c.width = 16; c.height = 16;
        fn(c.getContext('2d'));
        var t = new THREE.CanvasTexture(c);
        t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
        return t;
    }
    var tGrass = makeTex(function(ctx) { for (var i = 0; i < 256; i++) { var s = ((i * 7) % 5) * 6; ctx.fillStyle = 'rgb(' + (75 + s) + ',' + (175 + s) + ',' + (55 + s) + ')'; ctx.fillRect(i % 16, Math.floor(i / 16), 1, 1); } });
    var tDirt = makeTex(function(ctx) { for (var i = 0; i < 256; i++) { var s = ((i * 11) % 4) * 8; ctx.fillStyle = 'rgb(' + (120 + s) + ',' + (82 + s) + ',' + (52 + s) + ')'; ctx.fillRect(i % 16, Math.floor(i / 16), 1, 1); } });
    var tSide = makeTex(function(ctx) { for (var i = 0; i < 256; i++) { var x = i % 16, y = Math.floor(i / 16), top = y < 4 + (x % 3), s = ((i * 7) % 4) * 7; ctx.fillStyle = top ? 'rgb(' + (75 + s) + ',' + (175 + s) + ',' + (55 + s) + ')' : 'rgb(' + (120 + s) + ',' + (82 + s) + ',' + (52 + s) + ')'; ctx.fillRect(x, y, 1, 1); } });
    var tStone = makeTex(function(ctx) { for (var i = 0; i < 256; i++) { var s = ((i * 5) % 5) * 9; ctx.fillStyle = 'rgb(' + (115 + s) + ',' + (115 + s) + ',' + (120 + s) + ')'; ctx.fillRect(i % 16, Math.floor(i / 16), 1, 1); } });
    var tPlank = makeTex(function(ctx) { for (var i = 0; i < 256; i++) { var x = i % 16, y = Math.floor(i / 16), seam = (y % 4 === 0) || ((x + Math.floor(y / 4) * 8) % 16 === 0); ctx.fillStyle = seam ? '#7f5522' : '#c29b57'; ctx.fillRect(x, y, 1, 1); } });
    var tLog = makeTex(function(ctx) { for (var i = 0; i < 256; i++) { var x = i % 16, st = (x % 3 === 0) ? -14 : 0; ctx.fillStyle = 'rgb(' + (95 + st) + ',' + (68 + st) + ',' + (40 + st) + ')'; ctx.fillRect(x, Math.floor(i / 16), 1, 1); } });
    var tBrick = makeTex(function(ctx) { for (var i = 0; i < 256; i++) { var x = i % 16, y = Math.floor(i / 16), m = (y % 4 === 0) || ((x + (Math.floor(y / 4) % 2) * 4) % 8 === 0); ctx.fillStyle = m ? '#dcdde1' : '#b33939'; ctx.fillRect(x, y, 1, 1); } });
    var tSand = makeTex(function(ctx) { for (var i = 0; i < 256; i++) { var s = ((i * 3) % 4) * 7; ctx.fillStyle = 'rgb(' + (225 + s) + ',' + (210 + s) + ',' + (145 + s) + ')'; ctx.fillRect(i % 16, Math.floor(i / 16), 1, 1); } });
    var tDiam = makeTex(function(ctx) { for (var i = 0; i < 256; i++) { var x = i % 16, y = Math.floor(i / 16), gem = (x === 4 || x === 11) && (y === 5 || y === 10), s = ((i * 5) % 5) * 9; ctx.fillStyle = gem ? '#00cec9' : 'rgb(' + (115 + s) + ',' + (115 + s) + ',' + (120 + s) + ')'; ctx.fillRect(x, y, 1, 1); } });

    var blockMats = [
        [new THREE.MeshLambertMaterial({ map: tSide }), new THREE.MeshLambertMaterial({ map: tSide }), new THREE.MeshLambertMaterial({ map: tGrass }), new THREE.MeshLambertMaterial({ map: tDirt }), new THREE.MeshLambertMaterial({ map: tSide }), new THREE.MeshLambertMaterial({ map: tSide })],
        new THREE.MeshLambertMaterial({ map: tDirt }), new THREE.MeshLambertMaterial({ map: tStone }), new THREE.MeshLambertMaterial({ map: tPlank }),
        new THREE.MeshLambertMaterial({ map: tLog }), new THREE.MeshLambertMaterial({ map: tBrick }), new THREE.MeshLambertMaterial({ map: tSand }), new THREE.MeshLambertMaterial({ map: tDiam })
    ];
    var breakTimes = [0.55, 0.5, 1.35, 0.85, 0.95, 1.5, 0.45, 1.8];

    var mcWrap = document.createElement('div');
    mcWrap.style.cssText = 'display:none; position:fixed; inset:6px; background:#1e272e; border:4px solid #2f3542; border-radius:12px; z-index:60; overflow:hidden; touch-action:none;';
    var slotIcons = ['🟩', '🟫', '🪨', '🪵', '🌲', '🧱', '🟨', '💎', ''];
    var slotsHtml = '';
    for (var i = 0; i < 9; i++) {
        var border = i === 0 ? 'border:2px solid #ffffff;background:rgba(160,160,160,0.85);' : 'border:2px solid #373737;background:rgba(110,110,110,0.75);';
        slotsHtml += '<div class="mc-slot" data-s="' + i + '" style="position:relative;width:27px;height:27px;display:flex;align-items:center;justify-content:center;font-size:15px;box-sizing:border-box;' + border + '">' + slotIcons[i] + '<span id="mcCnt' + i + '" style="position:absolute;bottom:0;right:1px;font-size:9px;color:white;font-weight:bold;text-shadow:1px 1px 0 black;"></span></div>';
    }
    mcWrap.innerHTML = '<div id="mcCanvasBox" style="width:100%;height:100%;"></div><div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:white;font-size:20px;font-weight:bold;pointer-events:none;text-shadow:1px 1px 2px black;">+</div><div id="mcBreakBar" style="display:none;position:absolute;top:54%;left:50%;transform:translateX(-50%);width:90px;height:8px;background:rgba(0,0,0,0.6);border:1px solid white;border-radius:4px;overflow:hidden;pointer-events:none;"><div id="mcBreakFill" style="width:0%;height:100%;background:#2ed573;"></div></div><div style="position:absolute;top:8px;left:10px;right:10px;display:flex;justify-content:space-between;align-items:center;pointer-events:none;"><span id="mcModeBadge" style="background:rgba(0,0,0,0.65);color:#2ed573;padding:5px 9px;border-radius:6px;font-size:12px;font-weight:bold;">🎨 Творческий</span><button id="mcMenuBtn" style="pointer-events:auto;background:#57606f;border:2px solid #a4b0be;padding:6px 12px;font-size:12px;margin:0;border-radius:6px;">☰ Меню</button></div><div id="mcJoy" style="position:absolute;bottom:62px;left:18px;width:96px;height:96px;border-radius:50%;background:rgba(255,255,255,0.22);border:2px solid rgba(255,255,255,0.5);"><div id="mcStick" style="position:absolute;top:27px;left:27px;width:42px;height:42px;border-radius:50%;background:#dfe4ea;"></div></div><div style="position:absolute;bottom:62px;right:14px;display:flex;flex-direction:column;gap:7px;"><button id="mcJumpBtn" style="background:#57606f;border:2px solid #ced6e0;padding:10px 14px;font-size:13px;margin:0;border-radius:6px;">🦘 Прыжок</button><button id="mcDownBtn" style="display:none;background:#57606f;border:2px solid #ced6e0;padding:10px 14px;font-size:13px;margin:0;border-radius:6px;">⬇️ Вниз</button><button id="mcBreakBtn" style="background:#c0392b;border:2px solid #ff7675;padding:10px 14px;font-size:13px;margin:0;border-radius:6px;">⛏️ Сломать</button><button id="mcPlaceBtn" style="background:#d35400;border:2px solid #fab1a0;padding:10px 14px;font-size:13px;margin:0;border-radius:6px;">🧱 Поставить</button></div><div id="mcHeartsBar" style="display:none;position:absolute;bottom:42px;left:50%;transform:translateX(-50%);font-size:12px;letter-spacing:1px;text-shadow:1px 1px 1px black;pointer-events:none;white-space:nowrap;">❤️❤️❤️❤️❤️❤️❤️❤️❤️❤️</div><div id="mcHotbar" style="position:absolute;bottom:10px;left:50%;transform:translateX(-50%);display:flex;gap:1px;background:#1e1e1e;padding:2px;border:2px solid #555;">' + slotsHtml + '</div><div id="mcPauseModal" style="display:none;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(30,30,30,0.95);border:3px solid #7f8fa6;padding:16px;width:235px;text-align:center;color:white;z-index:70;"><h3 style="margin:0 0 10px;font-size:16px;">☰ Меню игры</h3><button id="setCreativeBtn" style="width:100%;background:#2ed573;color:#1e272e;margin-bottom:7px;padding:9px;border-radius:4px;">🎨 Режим: Творческий</button><button id="setSurvivalBtn" style="width:100%;background:#e67e22;margin-bottom:7px;padding:9px;border-radius:4px;">⚔️ Режим: Выживание</button><button id="mcResumeBtn" style="width:100%;background:#57606f;margin-bottom:7px;padding:9px;border-radius:4px;">▶️ Продолжить</button><button id="mcQuitBtn" style="width:100%;background:#ff4757;margin:0;padding:9px;border-radius:4px;">🚪 Выйти из Minecraft</button></div>';
    document.body.appendChild(mcWrap);
    mcWrap.querySelectorAll('button').forEach(function(b) { b.addEventListener('touchstart', function(e) { e.stopPropagation(); }); });
    var mcScene, mcCam, mcRen, mcInited = false, blocks = [], blockMap = {}, drops = [], selBlock = 0;
    var boxGeo = new THREE.BoxGeometry(1, 1, 1), dropGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
    var mcPos = { x: 0, y: 4, z: 4 }, mcVelY = 0, mcYaw = 0, mcPitch = -0.15, peakFallY = 4;
    var mJoyX = 0, mJoyZ = 0, mJoyId = null, mCamId = null, mLastX = 0, mLastY = 0;
    var ray = new THREE.Raycaster(), isBreaking = false, breakProgress = 0, breakTarget = null;

    function updateHotbarCounts() { for (var i = 0; i < 8; i++) { var el = document.getElementById('mcCnt' + i); if (el) el.innerText = mcMode === 'survival' ? invCounts[i] : ''; } }
    function addBlock(x, y, z, type) { if (type > 11 || blockMap[x + ',' + y + ',' + z]) return; var m = new THREE.Mesh(boxGeo, (window.mcExtraMats && window.mcExtraMats[type]) ? window.mcExtraMats[type] : blockMats[type]); m.position.set(x, y, z); m.userData = { bx: x, by: y, bz: z, btype: type }; mcScene.add(m); blocks.push(m); blockMap[x + ',' + y + ',' + z] = m; }
    function removeBlock(mesh, withDrop) { var d = mesh.userData; delete blockMap[d.bx + ',' + d.by + ',' + d.bz]; mcScene.remove(mesh); blocks.splice(blocks.indexOf(mesh), 1); if (withDrop) { var dm = new THREE.Mesh(dropGeo, blockMats[d.btype]); dm.position.set(d.bx, d.by, d.bz); mcScene.add(dm); drops.push({ mesh: dm, btype: d.btype, baseY: d.by, phase: Math.random() * 6 }); } }
    function updateHeartsUI() { var s = ''; for (var i = 0; i < 10; i++) s += (i < mcHearts ? '❤️' : '🖤'); document.getElementById('mcHeartsBar').innerText = s; }
    function setGameMode(mode) { mcMode = mode; isFlying = false; mcHearts = 10; updateHeartsUI(); updateHotbarCounts(); document.getElementById('mcDownBtn').style.display = 'none'; document.getElementById('mcModeBadge').innerText = mode === 'creative' ? '🎨 Творческий (2x прыжок = полёт)' : '⚔️ Выживание (удерживай ⛏️)'; document.getElementById('mcHeartsBar').style.display = mode === 'survival' ? 'block' : 'none'; document.getElementById('mcPauseModal').style.display = 'none'; }

    function initMinecraft3D() {
        if (mcInited) return; mcInited = true;
        var box = document.getElementById('mcCanvasBox');
        mcScene = new THREE.Scene(); mcScene.background = new THREE.Color(0x74b9ff);
        mcCam = new THREE.PerspectiveCamera(70, box.clientWidth / box.clientHeight, 0.1, 120);
        mcRen = new THREE.WebGLRenderer({ antialias: true }); mcRen.setSize(box.clientWidth, box.clientHeight); box.appendChild(mcRen.domElement);
        mcScene.add(new THREE.AmbientLight(0xffffff, 0.78));
        var dLight = new THREE.DirectionalLight(0xffffff, 0.55); dLight.position.set(15, 25, 15); mcScene.add(dLight);

        for (var x = -14; x <= 14; x++) for (var z = -14; z <= 14; z++) {
            var h = Math.round(Math.sin(x * 0.28) * Math.cos(z * 0.28) * 1.6);
            addBlock(x, h - 2, z, (x + z) % 7 === 0 ? 7 : 2); addBlock(x, h - 1, z, h > 0 ? 2 : 1);
            addBlock(x, h, z, (x > 7 && z > 5) ? 6 : (h > 1 ? 2 : 0));
        }
        [[-5, -5], [6, -7], [-8, 6], [9, -2]].forEach(function(tp) { var th = Math.round(Math.sin(tp[0] * 0.28) * Math.cos(tp[1] * 0.28) * 1.6); for (var ty = 1; ty <= 3; ty++) addBlock(tp[0], th + ty, tp[1], 4); for (var lx = tp[0] - 1; lx <= tp[0] + 1; lx++) for (var lz = tp[1] - 1; lz <= tp[1] + 1; lz++) addBlock(lx, th + 4, lz, 8); addBlock(lx, th + 5, lz, 8); });
        for (var bx = 2; bx <= 5; bx++) { addBlock(bx, 1, 2, 5); addBlock(bx, 2, 2, 5); }
        var jZone = document.getElementById('mcJoy'), jStick = document.getElementById('mcStick');
        jZone.addEventListener('touchstart', function(e) { e.stopPropagation(); mJoyId = e.changedTouches[0].identifier; });
        jZone.addEventListener('touchmove', function(e) { e.stopPropagation(); for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; if (t.identifier === mJoyId) { var r = jZone.getBoundingClientRect(), dx = t.clientX - (r.left + 48), dy = t.clientY - (r.top + 48), d = Math.hypot(dx, dy); if (d > 30) { dx = (dx / d) * 30; dy = (dy / d) * 30; } jStick.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; mJoyX = dx / 30; mJoyZ = dy / 30; } } });
        jZone.addEventListener('touchend', function(e) { for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === mJoyId) { mJoyId = null; mJoyX = 0; mJoyZ = 0; jStick.style.transform = 'translate(0,0)'; } });
        mcRen.domElement.addEventListener('touchstart', function(e) { var t = e.changedTouches[0]; mCamId = t.identifier; mLastX = t.clientX; mLastY = t.clientY; });
        mcRen.domElement.addEventListener('touchmove', function(e) { for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; if (t.identifier === mCamId) { mcYaw -= (t.clientX - mLastX) * 0.008; mcPitch = Math.max(-1.3, Math.min(1.3, mcPitch - (t.clientY - mLastY) * 0.008)); mLastX = t.clientX; mLastY = t.clientY; } } });

        document.getElementById('mcJumpBtn').onclick = function() { var now = Date.now(); if (mcMode === 'creative' && now - lastJumpTap < 320) { isFlying = !isFlying; mcVelY = 0; document.getElementById('mcDownBtn').style.display = isFlying ? 'block' : 'none'; document.getElementById('mcModeBadge').innerText = isFlying ? '🕊️ Полёт (Творческий)' : '🎨 Творческий (2x прыжок = полёт)'; lastJumpTap = 0; return; } lastJumpTap = now; if (isFlying) mcPos.y += 0.65; else if (Math.abs(mcVelY) < 0.01) mcVelY = 0.22; };
        document.getElementById('mcDownBtn').onclick = function() { if (isFlying) mcPos.y -= 0.65; };
        var brkBtn = document.getElementById('mcBreakBtn');
        function startBrk(e) { if (e) { e.stopPropagation(); e.preventDefault(); } if (mcMode === 'creative') { ray.setFromCamera(new THREE.Vector2(0, 0), mcCam); var hits = ray.intersectObjects(blocks); if (hits.length > 0 && hits[0].distance < 6) removeBlock(hits[0].object, false); } else isBreaking = true; }
        function stopBrk() { isBreaking = false; breakProgress = 0; document.getElementById('mcBreakBar').style.display = 'none'; }
        brkBtn.addEventListener('touchstart', startBrk, { passive: false }); brkBtn.addEventListener('touchend', stopBrk); brkBtn.onmousedown = startBrk; brkBtn.onmouseup = stopBrk;
        document.getElementById('mcPlaceBtn').onclick = function() { if (selBlock > 11 || (mcMode === 'survival' && (window.mcSurvInv ? window.mcSurvInv[selBlock] <= 0 : invCounts[selBlock] <= 0))) return; ray.setFromCamera(new THREE.Vector2(0, 0), mcCam); var hits = ray.intersectObjects(blocks); if (hits.length > 0 && hits[0].distance < 6) { var p = hits[0].object.position, n = hits[0].face.normal, nx = Math.round(p.x + n.x), ny = Math.round(p.y + n.y), nz = Math.round(p.z + n.z); if (!blockMap[nx + ',' + ny + ',' + nz]) { addBlock(nx, ny, nz, selBlock); if (mcMode === 'survival') { if(window.mcSurvInv){window.mcSurvInv[selBlock]--;window.syncMcHotbar();}else{invCounts[selBlock]--;} updateHotbarCounts(); } } } };
        document.querySelectorAll('.mc-slot').forEach(function(s) { s.addEventListener('touchstart', function(e) { e.stopPropagation(); }); s.onclick = function() { var si = parseInt(s.getAttribute('data-s'), 10); selBlock = (window.mcHotbarMap && si < 8) ? window.mcHotbarMap[si] : si; document.querySelectorAll('.mc-slot').forEach(function(el) { el.style.border = '2px solid #373737'; el.style.background = 'rgba(110,110,110,0.75)'; }); s.style.border = '2px solid #ffffff'; s.style.background = 'rgba(160,160,160,0.85)'; }; });
        document.getElementById('mcMenuBtn').onclick = function() { document.getElementById('mcPauseModal').style.display = 'block'; };
        document.getElementById('mcResumeBtn').onclick = function() { document.getElementById('mcPauseModal').style.display = 'none'; };
        document.getElementById('setCreativeBtn').onclick = function() { setGameMode('creative'); };
        document.getElementById('setSurvivalBtn').onclick = function() { setGameMode('survival'); };
        document.getElementById('mcQuitBtn').onclick = function() { document.getElementById('mcPauseModal').style.display = 'none'; mcActive = false; mcWrap.style.display = 'none'; };

        var lastMcT = Date.now();
        function mcLoop() {
            requestAnimationFrame(mcLoop); if (!mcActive) return;
            var now = Date.now(), dt = (now - lastMcT) / 1000; lastMcT = now;
            var boxEl = document.getElementById('mcCanvasBox');
            if (mcRen.domElement.width !== boxEl.clientWidth || mcRen.domElement.height !== boxEl.clientHeight) { mcCam.aspect = boxEl.clientWidth / boxEl.clientHeight; mcCam.updateProjectionMatrix(); mcRen.setSize(boxEl.clientWidth, boxEl.clientHeight); }
            if (isBreaking && mcMode === 'survival') {
                ray.setFromCamera(new THREE.Vector2(0, 0), mcCam); var hits = ray.intersectObjects(blocks);
                if (hits.length > 0 && hits[0].distance < 6) {
                    var hitObj = hits[0].object; if (breakTarget !== hitObj) { breakTarget = hitObj; breakProgress = 0; }
                    var reqTime = breakTimes[hitObj.userData.btype] || 0.8; breakProgress += dt;
                    document.getElementById('mcBreakBar').style.display = 'block'; document.getElementById('mcBreakFill').style.width = Math.min(100, (breakProgress / reqTime) * 100) + '%';
                    if (breakProgress >= reqTime) { removeBlock(hitObj, true); breakTarget = null; breakProgress = 0; document.getElementById('mcBreakBar').style.display = 'none'; }
                } else { breakProgress = 0; document.getElementById('mcBreakBar').style.display = 'none'; }
            }
            for (var d = drops.length - 1; d >= 0; d--) {
                var dr = drops[d]; dr.mesh.rotation.y += 0.05; dr.mesh.position.y = dr.baseY + Math.sin(now * 0.005 + dr.phase) * 0.1;
                if (Math.hypot(mcPos.x - dr.mesh.position.x, mcPos.z - dr.mesh.position.z) < 1.35 && Math.abs((mcPos.y + 0.5) - dr.mesh.position.y) < 1.8) { if(window.addPickedDropToJava){window.addPickedDropToJava(dr.btype);}else{invCounts[dr.btype]++;} updateHotbarCounts(); mcScene.remove(dr.mesh); drops.splice(d, 1); }
            }
            if (mJoyX !== 0 || mJoyZ !== 0) { var spd = isFlying ? 0.16 : 0.1; mcPos.x += (mJoyX * Math.cos(mcYaw) + mJoyZ * Math.sin(mcYaw)) * spd; mcPos.z += (mJoyZ * Math.cos(mcYaw) - mJoyX * Math.sin(mcYaw)) * spd; }
            var nx = mcPos.x, nz = mcPos.z, bx = Math.round(nx), bz = Math.round(nz), floorY = -6;
            for (var y = Math.floor(mcPos.y + 0.6); y >= -5; y--) if (blockMap[bx + ',' + y + ',' + bz]) { floorY = y + 0.5; break; } if (blockMap[bx + ',' + Math.round(mcPos.y + 0.5) + ',' + bz] || blockMap[bx + ',' + Math.round(mcPos.y + 1.3) + ',' + bz]) { mcPos.x -= (mJoyX * Math.cos(mcYaw) + mJoyZ * Math.sin(mcYaw)) * (isFlying ? 0.16 : 0.1); mcPos.z -= (mJoyZ * Math.cos(mcYaw) - mJoyX * Math.sin(mcYaw)) * (isFlying ? 0.16 : 0.1); }
            if (isFlying) { mcVelY = 0; if (mcPos.y < floorY) mcPos.y = floorY; peakFallY = mcPos.y; }
            else {
                mcPos.y += mcVelY; mcVelY -= 0.014; if (mcPos.y > peakFallY) peakFallY = mcPos.y;
                if (mcPos.y <= floorY) { var fallDist = peakFallY - floorY; if (mcMode === 'survival' && fallDist > 3.5) { mcHearts = Math.max(0, mcHearts - Math.floor(fallDist - 3)); updateHeartsUI(); if (mcHearts <= 0) { mcHearts = 10; updateHeartsUI(); mcPos.x = 0; mcPos.y = 4; mcPos.z = 0; } } mcPos.y = floorY; mcVelY = 0; peakFallY = floorY; }
            }
            if (mcPos.y < -7) { mcPos.x = 0; mcPos.y = 4; mcPos.z = 0; mcVelY = 0; peakFallY = 4; }
            mcCam.position.set(mcPos.x, mcPos.y + 1.5, mcPos.z); mcCam.rotation.order = 'YXZ'; mcCam.rotation.y = mcYaw; mcCam.rotation.x = mcPitch; mcRen.render(mcScene, mcCam);
        }
        mcLoop();
    }
    window.openMinecraftPC = function() { mcActive = true; mcWrap.style.display = 'block'; initMinecraft3D(); };
})();
