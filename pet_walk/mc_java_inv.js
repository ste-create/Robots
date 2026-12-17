(function() {
    var javaItems = [
        { id: 0, icon: '🟩', name: 'Дёрн' }, { id: 1, icon: '🟫', name: 'Земля' },
        { id: 2, icon: '🪨', name: 'Камень' }, { id: 3, icon: '🪵', name: 'Доски' },
        { id: 4, icon: '🌲', name: 'Бревно' }, { id: 5, icon: '🧱', name: 'Кирпич' },
        { id: 6, icon: '🟨', name: 'Песок' }, { id: 7, icon: '💎', name: 'Алмаз' },
        { id: 8, icon: '🌿', name: 'Листва' }, { id: 9, icon: '🧱', name: 'Булыжник' },
        { id: 10, icon: '🪟', name: 'Стекло' }, { id: 11, icon: '🪙', name: 'Золото' }
    ];

    window.mcHotbarMap = new Array(null, null, null, null, null, null, null, null);
    window.mcHotbarCnt = new Array(0, 0, 0, 0, 0, 0, 0, 0);
    window.mcSurvInv = new Array(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);

    var invSlots27 = new Array(27).fill(null);
    var invCnt27 = new Array(27).fill(0);
    var craftGrid2x2 = new Array(null, null, null, null);
    var picked = null;
    var dragTargets = new Array();

    var jModal = document.createElement('div');
    jModal.style.cssText = 'display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); width:314px; background:#c6c6c6; border:3px solid #373737; box-shadow:inset 3px 3px 0 #fff, inset -3px -3px 0 #555, 0 0 25px rgba(0,0,0,0.85); padding:8px; z-index:95; color:#373737; font-family:sans-serif; user-select:none; touch-action:none;';
    jModal.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<div style="display:flex;gap:4px;">' +
                '<button id="jTabSurv" style="padding:4px 8px;font-size:11px;margin:0;background:#8b8b8b;border:2px solid #373737;color:white;">🎒 Инвентарь</button>' +
                '<button id="jTabCrea" style="padding:4px 8px;font-size:11px;margin:0;background:#57606f;border:2px solid #373737;color:white;">🧱 Все блоки (Творч.)</button>' +
            '</div>' +
            '<button id="jCloseBtn" style="padding:3px 8px;font-size:11px;margin:0;background:#ff4757;border:2px solid #373737;color:white;">✖</button>' +
        '</div><div id="jBody"></div>';
    document.body.appendChild(jModal);
    jModal.addEventListener('touchstart', function(e) { e.stopPropagation(); });
    document.getElementById('jCloseBtn').onclick = function() { picked = null; dragTargets = new Array(); jModal.style.display = 'none'; };
    var slotCss = 'height:28px;background:#8b8b8b;border-top:2px solid #373737;border-left:2px solid #373737;border-right:2px solid #fff;border-bottom:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:15px;position:relative;box-sizing:border-box;';

    window.syncMcHotbar = function() {
        for (var i = 0; i < 8; i++) {
            var bId = window.mcHotbarMap[i], cnt = window.mcHotbarCnt[i] || 0;
            var s = document.querySelector('.mc-slot[data-s="' + i + '"]');
            if (s) {
                if (bId !== null && javaItems[bId] && cnt > 0) {
                    window.mcSurvInv[bId] = cnt;
                    s.innerHTML = javaItems[bId].icon + '<span id="mcCnt' + i + '" style="position:absolute;bottom:0;right:1px;font-size:9px;color:white;font-weight:bold;text-shadow:1px 1px 0 black;">' + (cnt > 1 ? cnt : '') + '</span>';
                } else { window.mcHotbarMap[i] = null; window.mcHotbarCnt[i] = 0; s.innerHTML = ''; }
            }
        }
    };

    function setSlotData(z, idx, id, cnt) {
        if (cnt <= 0) { id = null; cnt = 0; }
        if (z === 'inv') { invSlots27[idx] = id; invCnt27[idx] = cnt; }
        else if (z === 'hb' && idx < 8) { window.mcHotbarMap[idx] = id; window.mcHotbarCnt[idx] = cnt; }
        else if (z === 'craft') craftGrid2x2[idx] = id;
    }
    function getSlotData(z, idx) {
        if (z === 'inv') return { id: invSlots27[idx], cnt: invCnt27[idx] };
        if (z === 'hb') return { id: window.mcHotbarMap[idx], cnt: window.mcHotbarCnt[idx] };
        return { id: craftGrid2x2[idx], cnt: craftGrid2x2[idx] !== null ? 1 : 0 };
    }

    function applyJavaDragSplit() {
        if (!picked || dragTargets.length < 2) return;
        var share = Math.max(1, Math.floor(picked.cnt / dragTargets.length)), rem = picked.cnt;
        dragTargets.forEach(function(t) {
            if (rem <= 0) return;
            var add = Math.min(share, rem), cur = getSlotData(t.z, t.i);
            setSlotData(t.z, t.i, picked.id, (cur.id === picked.id ? cur.cnt : 0) + add);
            rem -= add;
        });
        setSlotData(picked.zone, picked.idx, picked.id, rem);
        picked = null; dragTargets = new Array(); window.syncMcHotbar();
    }

    function handleSlotTap(z, idx) {
        var cur = getSlotData(z, idx);
        if (!picked) { if (cur.id !== null && cur.cnt > 0) picked = { zone: z, idx: idx, id: cur.id, cnt: cur.cnt }; return; }
        if (picked.zone === z && picked.idx === idx) { picked = null; return; }
        if (picked.zone === 'crea') { setSlotData(z, idx, picked.id, 64); picked = null; window.syncMcHotbar(); return; }
        if (cur.id === picked.id) { setSlotData(z, idx, picked.id, cur.cnt + picked.cnt); setSlotData(picked.zone, picked.idx, null, 0); }
        else { setSlotData(z, idx, picked.id, picked.cnt); setSlotData(picked.zone, picked.idx, cur.id, cur.cnt); }
        picked = null; window.syncMcHotbar();
    }

    function getCraft2x2Result() {
        var f = craftGrid2x2.filter(function(x) { return x !== null; });
        if (f.length === 1 && f[0] === 4) return { id: 3, cnt: 4 };
        if (f.length === 1 && f[0] === 6) return { id: 10, cnt: 1 };
        if (f.length === 2 && f[0] === 1 && f[1] === 1) return { id: 5, cnt: 2 };
        return null;
    }
    function renderJavaTab(tab) {
        var body = document.getElementById('jBody');
        document.getElementById('jTabSurv').style.background = tab === 'surv' ? '#2ed573' : '#8b8b8b';
        document.getElementById('jTabCrea').style.background = tab === 'crea' ? '#0984e3' : '#8b8b8b';
        if (tab === 'surv') {
            var res = getCraft2x2Result();
            var html = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
                '<div style="display:flex;gap:4px;align-items:center;"><div style="display:flex;flex-direction:column;gap:2px;width:28px;">' +
                '<div style="' + slotCss + 'font-size:12px;">🪖</div><div style="' + slotCss + 'font-size:12px;">👕</div><div style="' + slotCss + 'font-size:12px;">👖</div><div style="' + slotCss + 'font-size:12px;">👢</div></div>' +
                '<div style="width:74px;height:118px;background:#000;border:2px solid #555;display:flex;align-items:center;justify-content:center;font-size:38px;">🧑</div></div>' +
                '<div style="display:flex;align-items:center;gap:6px;padding-right:6px;"><div style="display:grid;grid-template-columns:repeat(2,28px);gap:2px;">';
            for (var c = 0; c < 4; c++) {
                var cId = craftGrid2x2[c], selC = (picked && picked.zone === 'craft' && picked.idx === c) ? 'outline:2px solid #2ed573;background:#636e72;' : '';
                html += '<div class="j-slot" data-z="craft" data-i="' + c + '" style="' + slotCss + selC + '">' + (cId !== null ? javaItems[cId].icon : '') + '</div>';
            }
            html += '</div><div style="font-size:18px;font-weight:bold;">➔</div><div id="jCraftOut" style="' + slotCss + 'width:30px;height:30px;">' + (res ? javaItems[res.id].icon : '') + '</div></div></div><div style="display:grid;grid-template-columns:repeat(9,1fr);gap:2px;margin-bottom:7px;">';
            for (var i = 0; i < 27; i++) {
                var id27 = invSlots27[i], cnt27 = invCnt27[i], sel27 = ((picked && picked.zone === 'inv' && picked.idx === i) || dragTargets.some(function(t) { return t.z === 'inv' && t.i === i; })) ? 'outline:2px solid #2ed573;background:#636e72;' : '';
                html += '<div class="j-slot" data-z="inv" data-i="' + i + '" style="' + slotCss + sel27 + '">' + (id27 !== null ? javaItems[id27].icon + '<span style="position:absolute;bottom:0;right:1px;font-size:8px;color:white;">' + (cnt27 > 1 ? cnt27 : '') + '</span>' : '') + '</div>';
            }
            html += '</div><div style="display:grid;grid-template-columns:repeat(9,1fr);gap:2px;">';
            for (var h = 0; h < 9; h++) {
                var hId = h < 8 ? window.mcHotbarMap[h] : null, hCnt = h < 8 ? window.mcHotbarCnt[h] : 0;
                var selH = ((picked && picked.zone === 'hb' && picked.idx === h) || dragTargets.some(function(t) { return t.z === 'hb' && t.i === h; })) ? 'outline:2px solid #2ed573;background:#636e72;' : '';
                html += '<div class="' + (h < 8 ? 'j-slot' : '') + '" data-z="hb" data-i="' + h + '" style="' + slotCss + selH + '">' + (h === 8 ? '🎒' : (hId !== null ? javaItems[hId].icon + '<span style="position:absolute;bottom:0;right:1px;font-size:8px;color:white;">' + (hCnt > 1 ? hCnt : '') + '</span>' : '')) + '</div>';
            }
            html += '</div>'; body.innerHTML = html;
            body.querySelectorAll('.j-slot').forEach(function(el) { el.onclick = function() { if (dragTargets.length > 1) return; handleSlotTap(el.getAttribute('data-z'), parseInt(el.getAttribute('data-i'), 10)); renderJavaTab('surv'); }; });
            body.ontouchmove = function(e) {
                if (!picked || picked.zone === 'crea' || picked.cnt < 2) return;
                var t = e.touches[0], el = document.elementFromPoint(t.clientX, t.clientY), s = el && el.closest ? el.closest('.j-slot') : null;
                if (s) {
                    var z = s.getAttribute('data-z'), idx = parseInt(s.getAttribute('data-i'), 10), cur = getSlotData(z, idx);
                    if ((z !== picked.zone || idx !== picked.idx) && (cur.id === null || cur.id === picked.id) && !dragTargets.some(function(d) { return d.z === z && d.i === idx; })) {
                        dragTargets.push({ z: z, i: idx }); s.style.outline = '2px solid #2ed573';
                    }
                }
            };
            body.ontouchend = function() { if (picked && dragTargets.length >= 2) { applyJavaDragSplit(); renderJavaTab('surv'); } dragTargets = new Array(); };
            var outEl = document.getElementById('jCraftOut');
            if (outEl && res) outEl.onclick = function() { craftGrid2x2 = new Array(null, null, null, null); window.addPickedDropToJava(res.id); renderJavaTab('surv'); };
        } else {
            var htmlC = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:6px;">';
            javaItems.forEach(function(it) {
                var selC = (picked && picked.zone === 'crea' && picked.id === it.id) ? 'outline:2px solid #2ed573;background:#636e72;' : '';
                htmlC += '<div class="j-crea-item" data-id="' + it.id + '" style="' + slotCss + selC + 'height:38px;flex-direction:column;"><div style="font-size:17px;">' + it.icon + '</div><div style="font-size:9px;color:white;">' + it.name + '</div></div>';
            });
            htmlC += '</div><div style="display:grid;grid-template-columns:repeat(9,1fr);gap:2px;">';
            for (var h = 0; h < 9; h++) {
                var hId = h < 8 ? window.mcHotbarMap[h] : null;
                htmlC += '<div class="' + (h < 8 ? 'j-crea-hb' : '') + '" data-i="' + h + '" style="' + slotCss + '">' + (h === 8 ? '🎒' : (hId !== null ? javaItems[hId].icon : '')) + '</div>';
            }
            htmlC += '</div>'; body.innerHTML = htmlC;
            body.querySelectorAll('.j-crea-item').forEach(function(el) { el.onclick = function() { picked = { zone: 'crea', idx: -1, id: parseInt(el.getAttribute('data-id'), 10), cnt: 64 }; renderJavaTab('crea'); }; });
            body.querySelectorAll('.j-crea-hb').forEach(function(el) { el.onclick = function() { if (picked && picked.zone === 'crea') { handleSlotTap('hb', parseInt(el.getAttribute('data-i'), 10)); renderJavaTab('crea'); } }; });
        }
    }

    document.getElementById('jTabSurv').onclick = function() { picked = null; dragTargets = new Array(); renderJavaTab('surv'); };
    document.getElementById('jTabCrea').onclick = function() { picked = null; dragTargets = new Array(); renderJavaTab('crea'); };
    window.addPickedDropToJava = function(btype) {
        for (var i = 0; i < 8; i++) if (window.mcHotbarMap[i] === btype) { window.mcHotbarCnt[i]++; window.syncMcHotbar(); return; }
        for (var i = 0; i < 8; i++) if (window.mcHotbarMap[i] === null) { window.mcHotbarMap[i] = btype; window.mcHotbarCnt[i] = 1; window.syncMcHotbar(); return; }
        for (var j = 0; j < 27; j++) if (invSlots27[j] === btype) { invCnt27[j]++; return; }
        for (var j = 0; j < 27; j++) if (invSlots27[j] === null) { invSlots27[j] = btype; invCnt27[j] = 1; return; }
    };
    window.openJavaInv = function() { picked = null; dragTargets = new Array(); renderJavaTab('surv'); jModal.style.display = 'block'; };
    setInterval(function() {
        var s8 = document.querySelector('.mc-slot[data-s="8"]');
        if (s8 && !s8.dataset.jBound) {
            s8.dataset.jBound = '1';
            s8.ontouchstart = function(e) { e.stopPropagation(); e.preventDefault(); window.openJavaInv(); };
            s8.onclick = function(e) { e.stopPropagation(); window.openJavaInv(); };
        }
    }, 400);
    setTimeout(function() { window.syncMcHotbar(); }, 700);
})();
