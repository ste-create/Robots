
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x87ceeb);
        const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(renderer.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 0.75));
        const sun = new THREE.DirectionalLight(0xffffff, 0.65); sun.position.set(10, 20, 10); scene.add(sun);

        const parkScene = new THREE.Group();
        const flatScene = new THREE.Group();
        flatScene.visible = false;
        scene.add(parkScene, flatScene);

        let inFlat = false;
        const riverZ = 6.5, riverW = 3.2, bridgeX = 4.2;

        function getTerrainY(x, z) {
            if (inFlat) return 0;
            if (Math.abs(x) > 17.2 || Math.abs(z) > 17.2) return 0;
            if (x > 9.0 && x < 14.0 && z > -10 && z < 5.0) return 0;
            if (x < -7.5 && z < -7.5) return 0;
            const dz = Math.abs(z - riverZ);
            if (dz <= riverW / 2) return -0.55 * Math.cos((dz / (riverW / 2)) * (Math.PI / 2));
            const base = Math.sin(x * 0.22) * Math.cos(z * 0.22) * 0.95;
            if (dz < riverW / 2 + 1.8) { const t = (dz - riverW / 2) / 1.8; return base * (t * t * (3 - 2 * t)); }
            return base;
        }

        // Единая цельная поверхность парка (36x36) без дыр и наложений
        const groundGeo = new THREE.PlaneGeometry(36, 36, 48, 48);
        groundGeo.rotateX(-Math.PI / 2);
        const posAttr = groundGeo.attributes.position, colors = [];
        for (let i = 0; i < posAttr.count; i++) {
            const vx = posAttr.getX(i), vz = posAttr.getZ(i);
            if (Math.abs(vx) > 17.2 || Math.abs(vz) > 17.2) posAttr.setY(i, 0);
            else posAttr.setY(i, getTerrainY(vx, vz));
            const c = new THREE.Color(Math.abs(vz - riverZ) < riverW / 2 + 0.45 ? 0xf6e58d : 0x4cd137);
            colors.push(c.r, c.g, c.b);
        }
        groundGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        groundGeo.computeVertexNormals();
        parkScene.add(new THREE.Mesh(groundGeo, new THREE.MeshLambertMaterial({ vertexColors: true })));

        // Вода в речке и реалистичный арочный мостик
        const riverWater = new THREE.Mesh(new THREE.PlaneGeometry(36, riverW), new THREE.MeshLambertMaterial({ color: 0x00a8ff, transparent: true, opacity: 0.88 }));
        riverWater.rotation.x = -Math.PI / 2; riverWater.position.set(0, -0.12, riverZ);
        parkScene.add(riverWater);

        const niceBridge = new THREE.Group();
        const darkW = new THREE.MeshLambertMaterial({ color: 0x5c2e0a }), plankW = new THREE.MeshLambertMaterial({ color: 0x9c5a25 });
        const bLen = riverW + 2.2;
        for (let i = 0; i <= 16; i++) {
            const t = i / 16, z = -bLen / 2 + t * bLen, ay = Math.sin(t * Math.PI) * 0.28;
            const p = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.09, (bLen / 16) * 0.78), plankW);
            p.position.set(0, ay, z); p.rotation.x = -Math.cos(t * Math.PI) * 0.16; niceBridge.add(p);
        }
        [-1.0, 1.0].forEach(rx => {
            for (let i = 0; i <= 6; i++) {
                const t = i / 6, z = -bLen / 2 + t * bLen, ay = Math.sin(t * Math.PI) * 0.28;
                const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 8), darkW);
                post.position.set(rx, ay + 0.42, z); niceBridge.add(post);
            }
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, bLen), darkW);
            rail.position.set(rx, 0.92, 0); niceBridge.add(rail);
        });
        niceBridge.position.set(bridgeX, 0.16, riverZ);
        parkScene.add(niceBridge);

        // Ёлки ровно на земле и магазин
        [[-7, 1], [-8, 12], [0, 13], [15, 2], [15, -6]].forEach(pos => {
            const ty = getTerrainY(pos[0], pos[1]);
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.5), new THREE.MeshLambertMaterial({ color: 0x8b4513 }));
            trunk.position.set(pos[0], ty + 0.75, pos[1]);
            const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3, 8), new THREE.MeshLambertMaterial({ color: 0x218c74 }));
            leaves.position.set(pos[0], ty + 2.5, pos[1]);
            parkScene.add(trunk, leaves);
        });

        const shop = new THREE.Group();
        const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.4), new THREE.MeshLambertMaterial({ color: 0xd35400 })); counter.position.y = 0.55;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.1, 4), new THREE.MeshLambertMaterial({ color: 0xff4757 })); roof.position.y = 2.65; roof.rotation.y = Math.PI / 4;
        [-1.1, 1.1].forEach(px => { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2), new THREE.MeshLambertMaterial({ color: 0xffffff })); pole.position.set(px, 1.6, 0.5); shop.add(pole); });
        shop.add(counter, roof); shop.position.set(-3, getTerrainY(-3, -7), -7); parkScene.add(shop);

        // Полоса препятствий справа (x = 11.5)
        const track = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 13), new THREE.MeshLambertMaterial({ color: 0xeccc68 }));
        track.rotation.x = -Math.PI / 2; track.position.set(11.5, 0.02, -2); parkScene.add(track);

        const obstacles = [
            { z: 3.5, type: 'start', h: 0 }, { z: 1.0, type: 'fence', h: 0.7, color: 0xff4757 },
            { z: -1.5, type: 'fence', h: 0.9, color: 0xffa502 }, { z: -4.0, type: 'hoop', h: 0.85, color: 0x1e90ff },
            { z: -6.5, type: 'fence', h: 0.75, color: 0x9c88ff }, { z: -8.5, type: 'finish', h: 0 }
        ];
        obstacles.forEach(ob => {
            if (ob.type === 'start') {
                const pad = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.2), new THREE.MeshLambertMaterial({ color: 0x2ed573 }));
                pad.position.set(11.5, 0.05, ob.z); parkScene.add(pad);
            } else if (ob.type === 'fence') {
                [-1.3, 1.3].forEach(px => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, ob.h + 0.3), new THREE.MeshLambertMaterial({ color: 0xffffff })); p.position.set(11.5 + px, (ob.h + 0.3) / 2, ob.z); parkScene.add(p); });
                const bar = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.16, 0.12), new THREE.MeshLambertMaterial({ color: ob.color }));
                bar.position.set(11.5, ob.h, ob.z); parkScene.add(bar);
            } else if (ob.type === 'hoop') {
                const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.09, 8, 20), new THREE.MeshLambertMaterial({ color: ob.color }));
                hoop.position.set(11.5, 1.1, ob.z); parkScene.add(hoop);
            } else if (ob.type === 'finish') {
                [-1.4, 1.4].forEach(px => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4), new THREE.MeshLambertMaterial({ color: 0xffd32a })); p.position.set(11.5 + px, 1.2, ob.z); parkScene.add(p); });
                const top = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.35, 0.2), new THREE.MeshLambertMaterial({ color: 0xff4757 }));
                top.position.set(11.5, 2.3, ob.z); parkScene.add(top);
            }
        });
        // Внешний город без наложения на парк (стык ровно на 18.0)
        const roadMat = new THREE.MeshLambertMaterial({ color: 0x383838 });
        const walkMat = new THREE.MeshLambertMaterial({ color: 0xb2bec3 });
        const cityGrass = new THREE.MeshLambertMaterial({ color: 0x44bd32 });

        [[0, -21, 48, 6], [0, 21, 48, 6], [-21, 0, 6, 36], [21, 0, 6, 36]].forEach(r => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(r[2], 0.1, r[3]), roadMat); m.position.set(r[0], -0.05, r[1]); parkScene.add(m);
        });
        [[0, -24.8, 52, 1.6], [0, 24.8, 52, 1.6], [-24.8, 0, 1.6, 48], [24.8, 0, 1.6, 48]].forEach(w => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(w[2], 0.14, w[3]), walkMat); m.position.set(w[0], -0.04, w[1]); parkScene.add(m);
        });
        [[0, -33, 80, 15], [0, 33, 80, 15], [-33, 0, 15, 51], [33, 0, 15, 51]].forEach(g => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(g[2], 0.1, g[3]), cityGrass); m.position.set(g[0], -0.05, g[1]); parkScene.add(m);
        });

        function makeHouse(w, h, d, col) {
            const g = new THREE.Group();
            const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: col })); box.position.y = h / 2; g.add(box);
            const wm = new THREE.MeshBasicMaterial({ color: 0xffeaa7 });
            for (let y = 2.5; y < h - 1; y += 2.5) for (let x = -w / 2 + 1.4; x <= w / 2 - 1.4; x += 2.0) {
                const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), wm); win.position.set(x, y, d / 2 + 0.03); g.add(win);
            }
            return g;
        }
        [[-18, -30, 9, 16, 6, 0x95a5a6, 0], [-4, -30, 9, 19, 6, 0x7f8c8d, 0], [10, -30, 9, 15, 6, 0xd2b48c, 0],
         [30, -12, 6, 17, 9, 0x7f8c8d, -Math.PI / 2], [30, 6, 6, 15, 9, 0xd2b48c, -Math.PI / 2],
         [-30, -12, 6, 18, 9, 0xd2b48c, Math.PI / 2], [-30, 6, 6, 15, 9, 0x95a5a6, Math.PI / 2],
         [-12, 30, 10, 16, 6, 0x7f8c8d, Math.PI], [6, 30, 10, 18, 6, 0x95a5a6, Math.PI]].forEach(c => {
            const b = makeHouse(c[2], c[3], c[4], c[5]); b.position.set(c[0], 0, c[1]); b.rotation.y = c[6]; parkScene.add(b);
        });

        // Наш жилой дом с подъездом в углу парка (x = -12, z = -12)
        const homeB = makeHouse(7.5, 11, 5.5, 0xe67e22); homeB.position.set(-12, 0, -12);
        const pDoor = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.5, 0.2), new THREE.MeshLambertMaterial({ color: 0x2c3e50 })); pDoor.position.set(0, 1.25, 2.8);
        const pRoof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 1.4), new THREE.MeshLambertMaterial({ color: 0x34495e })); pRoof.position.set(0, 2.7, 3.35);
        homeB.add(pDoor, pRoof); parkScene.add(homeB);

        // Квартира: ванная, спальня с ПК, гостиная и кухня
        flatScene.add(new THREE.AmbientLight(0xffffff, 0.85));
        const fFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshLambertMaterial({ color: 0xc68b59 })); fFloor.rotation.x = -Math.PI / 2;
        const fCeil = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshLambertMaterial({ color: 0xfdfdfd })); fCeil.rotation.x = Math.PI / 2; fCeil.position.y = 3.8;
        flatScene.add(fFloor, fCeil);

        const wallMat = new THREE.MeshLambertMaterial({ color: 0xf5ebe0 }), woodMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 }), tileMat = new THREE.MeshLambertMaterial({ color: 0xdff9fb });
        [[0, 1.9, -6, 12, 3.8, 0.2, wallMat], [-6, 1.9, 0, 0.2, 3.8, 12, wallMat], [6, 1.9, 0, 0.2, 3.8, 12, wallMat], [0, 1.9, 6, 12, 3.8, 0.2, wallMat],
         [-3.6, 1.9, -1.5, 4.8, 3.8, 0.18, tileMat], [-1.2, 1.9, -4.4, 0.18, 3.8, 3.2, tileMat],
         [1.2, 1.9, -3.5, 0.18, 3.8, 5.0, wallMat], [4.2, 1.9, -1.0, 3.6, 3.8, 0.18, wallMat]].forEach(w => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(w[3], w[4], w[5]), w[6]); m.position.set(w[0], w[1], w[2]); flatScene.add(m);
        });

        // Ванная, спальня с ПК, гостиная и кухня
        const tub = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 1.0), new THREE.MeshLambertMaterial({ color: 0xffffff })); tub.position.set(-4.6, 0.33, -5.2);
        const tubW = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.78), new THREE.MeshLambertMaterial({ color: 0x00a8ff })); tubW.rotation.x = -Math.PI / 2; tubW.position.set(-4.6, 0.66, -5.2);
        const sink = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.55), new THREE.MeshLambertMaterial({ color: 0xffffff })); sink.position.set(-2.4, 0.43, -5.5);
        const bed = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.5, 2.5), woodMat); bed.position.set(4.6, 0.25, -4.4);
        const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.25, 1.7), new THREE.MeshLambertMaterial({ color: 0x81b29a })); blanket.position.set(4.6, 0.55, -4.0);
        const pcDesk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.78, 0.8), woodMat); pcDesk.position.set(2.2, 0.39, -5.3);
        const pcMon = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 0.08), new THREE.MeshBasicMaterial({ color: 0x0984e3 })); pcMon.position.set(2.2, 1.15, -5.45);
        const pcChair = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.55), new THREE.MeshLambertMaterial({ color: 0xe84118 })); pcChair.position.set(2.2, 0.25, -4.4);
        const carpet = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), new THREE.MeshLambertMaterial({ color: 0xe07a5f })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(-2.8, 0.02, 1.8);
        const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 1.0), new THREE.MeshLambertMaterial({ color: 0x3d5a80 })); sofa.position.set(-3.2, 0.33, 0.2);
        const tvBox = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.95, 0.1), new THREE.MeshBasicMaterial({ color: 0x1e272e })); tvBox.position.set(-3.2, 1.1, 3.6);
        const kitchen = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.92, 0.85), new THREE.MeshLambertMaterial({ color: 0xe9c46a })); kitchen.position.set(3.6, 0.46, 3.8);
        const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.15), woodMat); exitDoor.position.set(0, 1.2, 5.85);
        flatScene.add(tub, tubW, sink, bed, blanket, pcDesk, pcMon, pcChair, carpet, sofa, tvBox, kitchen, exitDoor);
                                let gh = getTerrainY(playerPos.x, playerPos.z);
                if (Math.abs(playerPos.x - bridgeX) < 1.1 && Math.abs(playerPos.z - riverZ) < riverW / 2 + 0.8) gh = 0.24;
                playerPos.y += playerVelY; playerVelY -= 0.015;
                if (playerPos.y <= gh) { playerPos.y = gh; playerVelY = 0; onGround = true; }

                if (caughtPet && !caughtPet.runningCourse && (Math.hypot(caughtPet.mesh.position.x - 11.5, caughtPet.mesh.position.z - 3.5) < 1.6 || Math.hypot(playerPos.x - 11.5, playerPos.z - 3.5) < 1.8)) {
                    if (caughtPet.hunger < 50) document.getElementById('status').innerText = `У ${caughtPet.name} мало здоровья (<50%)!`;
                    else { caughtPet.runningCourse = true; caughtPet.step = 1; document.getElementById('status').innerText = `🏃 ${caughtPet.name} прыгает через барьеры!`; releaseLeash(); }
                }

                const cat = pets[0];
                const inW = Math.abs(cat.mesh.position.z - riverZ) < riverW / 2 - 0.15 && Math.abs(cat.mesh.position.x - bridgeX) > 1.1;
                if (inW && !catScare) {
                    catScare = true; if (caughtPet === cat) releaseLeash();
                    cat.happy = Math.max(0, cat.happy - 50); updateUI();
                    cat.mesh.position.z = riverZ + (cat.mesh.position.z >= riverZ ? 1 : -1) * (riverW / 2 + 1.1);
                    cat.mesh.position.y = getTerrainY(cat.mesh.position.x, cat.mesh.position.z);
                    cat.jumpVel = 0.22; cat.jumping = true;
                    document.getElementById('status').innerText = '🙀 Барсик испугался воды (-50% радости)!';
                } else if (!inW) catScare = false;

                cars.forEach(c => { c.progress += c.speed; const pos = getLoopPos(c.progress, 21); c.mesh.position.set(pos.x, 0.05, pos.z); c.mesh.rotation.y = pos.rot; });
                peds.forEach(p => {
                    p.offset += 0.03 * p.dir; if (p.offset > 15 || p.offset < -15) p.dir *= -1;
                    if (p.side === 0) { p.mesh.position.set(p.offset, 0.04, -24.8); p.mesh.rotation.y = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
                    else if (p.side === 1) { p.mesh.position.set(p.offset, 0.04, 24.8); p.mesh.rotation.y = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
                    else if (p.side === 2) { p.mesh.position.set(-24.8, 0.04, p.offset); p.mesh.rotation.y = p.dir > 0 ? 0 : Math.PI; }
                    else { p.mesh.position.set(24.8, 0.04, p.offset); p.mesh.rotation.y = p.dir > 0 ? 0 : Math.PI; }
                });
                const t = Date.now() * 0.002;
                riverDucks.forEach(d => {
                    if (breadCrumbs.length > 0) {
                        const trg = breadCrumbs[0].mesh.position, dx = trg.x - d.mesh.position.x, dz = trg.z - d.mesh.position.z, dist = Math.hypot(dx, dz);
                        if (dist > 0.35) { d.mesh.position.x += (dx / dist) * 0.03; d.mesh.position.z += (dz / dist) * 0.03; d.mesh.lookAt(trg.x, -0.03, trg.z); }
                    } else {
                        const nx = d.baseX + Math.sin(t * 0.6 + d.phase) * 1.6, nz = riverZ + Math.cos(t * 0.9 + d.phase) * 0.65;
                        d.mesh.lookAt(nx, -0.03, nz); d.mesh.position.set(nx, -0.03 + Math.sin(t * 3 + d.phase) * 0.015, nz);
                    }
                });
                for (let i = breadCrumbs.length - 1; i >= 0; i--) if (--breadCrumbs[i].life <= 0) { parkScene.remove(breadCrumbs[i].mesh); breadCrumbs.splice(i, 1); }
            } else {
                playerPos.x = Math.max(-5.3, Math.min(5.3, playerPos.x)); playerPos.z = Math.max(-5.3, Math.min(5.3, playerPos.z));
                playerPos.y = 0; playerVelY = 0; onGround = true;
                document.getElementById('doorBtn').style.display = Math.hypot(playerPos.x, playerPos.z - 5.3) < 2.2 ? 'block' : 'none';
                document.getElementById('pcBtn').style.display = Math.hypot(playerPos.x - 2.2, playerPos.z + 4.5) < 2.2 ? 'block' : 'none';
            }

            playerMesh.position.set(playerPos.x, playerPos.y, playerPos.z);

            if (caughtPet && !caughtPet.runningCourse) {
                const dx = playerPos.x - caughtPet.mesh.position.x, dz = playerPos.z - caughtPet.mesh.position.z, dist = Math.hypot(dx, dz);
                if (dist > 1.3) { caughtPet.mesh.position.x += (dx / dist) * 0.12; caughtPet.mesh.position.z += (dz / dist) * 0.12; caughtPet.mesh.lookAt(playerPos.x, caughtPet.mesh.position.y, playerPos.z); }
                const pBridge = !inFlat && Math.abs(caughtPet.mesh.position.x - bridgeX) < 1.1 && Math.abs(caughtPet.mesh.position.z - riverZ) < riverW / 2 + 0.8;
                caughtPet.mesh.position.y = inFlat ? 0 : (pBridge ? 0.24 : getTerrainY(caughtPet.mesh.position.x, caughtPet.mesh.position.z));
                leashGeo.setFromPoints([new THREE.Vector3(playerPos.x, playerPos.y + 0.9, playerPos.z), new THREE.Vector3(caughtPet.mesh.position.x, caughtPet.mesh.position.y + 0.6, caughtPet.mesh.position.z + 0.3)]);
            }

            if (petAnimTime > 0) {
                petAnimTime--; const w = Math.sin(petAnimTime * 0.35) * 0.35;
                if (!isThirdPerson) { fpHand.visible = true; fpHand.position.y = -0.32 + w * 0.25; fpHand.rotation.x = -0.3 + w; }
                else { fpHand.visible = false; rightArm.rotation.x = -1.1 + w; rightArm.position.set(0.35, 1.15, 0.32); }
            } else { fpHand.visible = false; rightArm.rotation.x = 0; rightArm.position.set(0.4, 0.95, 0.05); }

            if (!isThirdPerson) { camera.position.set(playerPos.x, playerPos.y + 1.5, playerPos.z); camera.rotation.order = 'YXZ'; camera.rotation.y = yaw; camera.rotation.x = pitch; }
            else { camera.position.set(playerPos.x + Math.sin(yaw) * Math.cos(pitch) * 5.5, playerPos.y + 1.5 - Math.sin(pitch) * 5.5, playerPos.z + Math.cos(yaw) * Math.cos(pitch) * 5.5); camera.lookAt(playerPos.x, playerPos.y + 1.1, playerPos.z); }

            const time = Date.now() * 0.008;
            pets.forEach(p => {
                p.tail.rotation.z = Math.sin(time) * 0.35;
                if (p.runningCourse) {
                    const tz = obstacles[p.step].z;
                    p.mesh.position.x += (11.5 - p.mesh.position.x) * 0.12; p.mesh.position.z += (tz - p.mesh.position.z) * 0.09; p.mesh.lookAt(11.5, 0, tz - 1);
                    const dObs = Math.abs(p.mesh.position.z - tz);
                    p.mesh.position.y = dObs < 1.1 ? Math.cos((dObs / 1.1) * (Math.PI / 2)) * 1.15 : 0;
                    if (dObs < 0.25 && ++p.step >= obstacles.length) {
                        p.runningCourse = false; p.mesh.position.set(9.0, 0, -7); p.hunger = Math.max(0, p.hunger - 50); p.happy = Math.max(0, p.happy - 20); coins += 35; updateUI();
                        document.getElementById('status').innerText = `🏆 ${p.name} прошёл барьеры! +35💰`;
                    }
                } else if (p.jumping) {
                    const bh = inFlat ? 0 : getTerrainY(p.mesh.position.x, p.mesh.position.z);
                    p.mesh.position.y += p.jumpVel; p.jumpVel -= 0.015;
                    if (p.mesh.position.y <= bh) { p.mesh.position.y = bh; p.jumpVel = 0; p.jumping = false; }
                }
                if (p.spin > 0) { p.mesh.rotation.y += 0.25; p.spin -= 0.25; }
            });
            renderer.render(scene, camera);
        }
        animate();
    