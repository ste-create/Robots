(function() {
    // 1. Сохраняем доступ к обеим системам квестов (обычным и мегаквестам)
    var regularOpenPC = null;
    // Восстанавливаем логику обычных квестов из city_update.js
    var regTasks = [
        { desc: 'Покорми уточек хлебными крошками в парке!', reward: 20, check: function() { return typeof breadCrumbs !== 'undefined' && breadCrumbs.length > 0; } },
        { desc: 'Погладь Барсика или Шарика!', reward: 15, check: function() { return typeof petAnimTime !== 'undefined' && petAnimTime > 0; } },
        { desc: 'Купи любую еду в продуктовом магазине!', reward: 25, check: function() { return typeof window.myBag !== 'undefined' && window.myBag.length > 0; } },
        { desc: 'Выполни команду с питомцем!', reward: 20, check: function() { return pets.some(function(p) { return p.spin > 0; }); } }
    ];
    var regIdx = 0, regDone = false;

    setInterval(function() {
        if (regIdx < regTasks.length && !regDone && regTasks[regIdx].check()) regDone = true;
    }, 300);

    var megaOpenPC = openPC; // текущая функция из super_quests.js / fire_quest.js
    var activeTab = 'regular'; // 'regular' или 'mega'

    function renderPcTabs(tab) {
        activeTab = tab;
        var modal = document.getElementById('questModal');
        var tabsHtml = '<div style="display:flex;gap:6px;margin-bottom:10px;">' +
            '<button id="tabRegBtn" style="flex:1;padding:8px;font-size:12px;margin:0;background:' + (tab === 'regular' ? '#0984e3' : '#636e72') + ';">📋 Обычные</button>' +
            '<button id="tabMegaBtn" style="flex:1;padding:8px;font-size:12px;margin:0;background:' + (tab === 'mega' ? '#e84118' : '#636e72') + ';">🔥 Мегаквесты</button>' +
            '</div>';

        if (tab === 'regular') {
            if (regIdx >= regTasks.length) {
                modal.innerHTML = tabsHtml + '<p style="font-size:14px;">🎉 Все обычные задания выполнены!</p><button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
            } else {
                var t = regTasks[regIdx];
                var btn = regDone
                    ? '<button id="claimRegBtn" style="background:#2ed573;">🎁 Забрать +' + t.reward + '💰</button>'
                    : '<button disabled style="background:#636e72;opacity:0.7;">⏳ Сначала выполни задание</button>';
                modal.innerHTML = tabsHtml + '<h4 style="margin:4px 0;">Задание #' + (regIdx + 1) + '</h4><p style="font-size:14px;">' + t.desc + '</p>' + btn + '<button class="close" onclick="this.parentElement.style.display=\'none\'">Закрыть</button>';
            }
        } else {
            megaOpenPC();
            modal.innerHTML = tabsHtml + modal.innerHTML;
        }

        modal.style.display = 'block';
        modal.querySelectorAll('button').forEach(function(b) {
            b.addEventListener('touchstart', function(e) { e.stopPropagation(); });
        });

        var bReg = document.getElementById('tabRegBtn');
        var bMega = document.getElementById('tabMegaBtn');
        var bClaim = document.getElementById('claimRegBtn');
        if (bReg) bReg.onclick = function() { renderPcTabs('regular'); };
        if (bMega) bMega.onclick = function() { renderPcTabs('mega'); };
        if (bClaim) bClaim.onclick = function() {
            coins += regTasks[regIdx].reward;
            updateUI();
            regIdx++;
            regDone = false;
            modal.style.display = 'none';
            document.getElementById('status').innerText = '💻 Обычное задание выполнено!';
        };
    }

    openPC = function() {
        renderPcTabs(activeTab);
    };

    // 2. Адаптация под горизонтальный режим телефона (Landscape, как в Roblox/Minecraft)
    function applyResponsiveLayout() {
        var w = window.innerWidth, h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);

        var isLandscape = w > h;
        var jumpBtn = document.getElementById('jumpBtn');
        var joyZone = document.getElementById('joyZone');
        var actions = document.querySelector('.actions');
        var statusEl = document.getElementById('status');

        var bagBtn = Array.from(document.querySelectorAll('button')).find(function(b) { return b.innerText.indexOf('Рюкзак') !== -1; });
        var timeBtn = Array.from(document.querySelectorAll('button')).find(function(b) { return b.innerText.indexOf('День') !== -1 || b.innerText.indexOf('Ночь') !== -1; });

        if (isLandscape) {
            // Горизонтальный режим: как в мобильном Roblox/Minecraft
            if (statusEl) statusEl.style.top = '58px';
            if (joyZone) { joyZone.style.bottom = '18px'; joyZone.style.left = '22px'; }
            // Кнопка прыжка справа внизу под большой палец (рядом с действиями)
            if (jumpBtn) {
                jumpBtn.style.left = 'auto';
                jumpBtn.style.right = '145px';
                jumpBtn.style.bottom = '20px';
                jumpBtn.style.width = '105px';
                jumpBtn.style.padding = '14px 10px';
            }
            // Рюкзак и День/Ночь компактно слева сверху под HUD
            if (bagBtn) { bagBtn.style.top = '62px'; bagBtn.style.left = '10px'; bagBtn.style.width = '105px'; bagBtn.style.padding = '7px'; }
            if (timeBtn) { timeBtn.style.top = '62px'; timeBtn.style.left = '122px'; timeBtn.style.width = '88px'; timeBtn.style.padding = '7px'; }
            if (actions) { actions.style.bottom = '14px'; actions.style.right = '12px'; actions.style.gap = '5px'; }
            if (actions) actions.querySelectorAll('button').forEach(function(b) { b.style.padding = '8px 10px'; b.style.fontSize = '12px'; });
        } else {
            // Вертикальный режим: возвращаем стандартную раскладку
            if (statusEl) statusEl.style.top = '92px';
            if (joyZone) { joyZone.style.bottom = '25px'; joyZone.style.left = '25px'; }
            if (jumpBtn) {
                jumpBtn.style.left = '20px';
                jumpBtn.style.right = 'auto';
                jumpBtn.style.bottom = '150px';
                jumpBtn.style.width = '120px';
                jumpBtn.style.padding = '11px 13px';
            }
            if (bagBtn) { bagBtn.style.top = '250px'; bagBtn.style.left = '20px'; bagBtn.style.width = '120px'; bagBtn.style.padding = '10px'; }
            if (timeBtn) { timeBtn.style.top = '298px'; timeBtn.style.left = '20px'; timeBtn.style.width = '120px'; timeBtn.style.padding = '9px'; }
            if (actions) { actions.style.bottom = '20px'; actions.style.right = '15px'; actions.style.gap = '8px'; }
            if (actions) actions.querySelectorAll('button').forEach(function(b) { b.style.padding = '11px 13px'; b.style.fontSize = '14px'; });
        }
    }

    window.addEventListener('resize', applyResponsiveLayout);
    window.addEventListener('orientationchange', function() { setTimeout(applyResponsiveLayout, 150); });
    setTimeout(applyResponsiveLayout, 200);
})();
