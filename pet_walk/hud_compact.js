(function() {
    var hud = document.getElementById('hud');
    if (!hud) return;
    hud.style.gap = '4px';
    hud.style.left = '6px';
    hud.style.right = '6px';

    hud.querySelectorAll('.card').forEach(function(c) {
        c.style.minWidth = '0';
        c.style.flex = '1';
        c.style.padding = '5px 6px';
        c.style.fontSize = '11px';
        c.style.lineHeight = '1.35';
    });

    if (hud.children[0]) {
        hud.children[0].innerHTML = '<b>🐈 Барсик</b><br>🍖 <b id="b-hp-txt">90%</b><br>❤️ <b id="b-fn-txt">80%</b>';
    }
    if (hud.children[3]) {
        hud.children[3].innerHTML = '<b>🐕 Шарик</b><br>🍖 <b id="s-hp-txt">90%</b><br>❤️ <b id="s-fn-txt">80%</b>';
    }

    var origUpdateUI = updateUI;
    updateUI = function() {
        document.getElementById('coins').innerText = coins;
        document.getElementById('food').innerText = food;
        document.getElementById('treat').innerText = treat;
        document.getElementById('crumbs').innerText = crumbs;
        pets.forEach(function(p) {
            var hEl = document.getElementById(p.prefix + '-hp-txt');
            var fEl = document.getElementById(p.prefix + '-fn-txt');
            if (hEl) hEl.innerText = Math.round(p.hunger) + '%';
            if (fEl) fEl.innerText = Math.round(p.happy) + '%';
        });
    };
    updateUI();
})();
