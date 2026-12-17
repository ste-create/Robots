(function() {
    var premFood = 0;

    var pBtn = document.createElement('button');
    pBtn.innerText = '🐾 Премиум-зоо';
    pBtn.style.cssText = 'display:none; position:absolute; top:135px; left:50%; transform:translateX(-50%); background:#e67e22; z-index:15; padding:12px 18px; font-size:15px;';
    pBtn.addEventListener('touchstart', e => e.stopPropagation());
    document.body.appendChild(pBtn);

    var pModal = document.createElement('div');
    pModal.className = 'modal';
    pModal.innerHTML = '<h3>🐾 Премиум Зоомагазин</h3>' +
        '<p style="font-size:12px;color:#dfe6e9;margin:0 0 8px;">В запасе премиум-еды: <b id="premCount">0</b></p>' +
        '<button onclick="buyPremPetFood(18, false)">🥩 Премиум-корм (100% сытость) — 18💰</button>' +
        '<button onclick="buyPremPetFood(25, true)">👑 Королевский обед (100% всё) — 25💰</button>' +
        '<button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
    document.body.appendChild(pModal);
    pModal.querySelectorAll('button').forEach(b => b.addEventListener('touchstart', e => e.stopPropagation()));

    window.buyPremPetFood = function(price, fullHappy) {
        if (coins < price) { document.getElementById('status').innerText = 'Не хватает монет!'; return; }
        coins -= price; updateUI();
        premFood += fullHappy ? 2 : 1;
        document.getElementById('premCount').innerText = premFood;
        document.getElementById('status').innerText = '✨ Куплен премиум-корм! Нажми «Покормить» рядом с питомцем';
    };

    pBtn.onclick = function() {
        document.getElementById('premCount').innerText = premFood;
        pModal.style.display = 'block';
    };

    var prevInteract = interact;
    interact = function(action) {
        if (action === 'feed' && premFood > 0) {
            var fed = false;
            pets.forEach(p => {
                if (p.inFlat === inFlat && !p.runningCourse && Math.hypot(playerPos.x - p.mesh.position.x, playerPos.z - p.mesh.position.z) < 2.8) {
                    fed = true;
                    p.mesh.lookAt(playerPos.x, p.mesh.position.y, playerPos.z);
                    premFood--;
                    p.hunger = 100;
                    p.happy = Math.min(100, p.happy + 50);
                    p.jumpVel = 0.2; p.jumping = true;
                    updateUI();
                    document.getElementById('status').innerText = '👑 ' + p.name + ' полностью наелся (100%)!';
                }
            });
            if (fed) return;
        }
        prevInteract(action);
    };

    function checkFarShop() {
        requestAnimationFrame(checkFarShop);
        var inside1stFloor = !inFlat && playerPos.y < 1.2 && playerPos.x > -32.5 && playerPos.x < -25.5 && Math.abs(playerPos.z + 12) < 4.5;
        var fireActive = (typeof window.fireStage !== "undefined" && window.fireStage > 0 && window.fireStage < 9); if (fireActive) pModal.style.display = "none";
        pBtn.style.display = (inside1stFloor && !fireActive) ? 'block' : 'none';
    }
    checkFarShop();
})();
