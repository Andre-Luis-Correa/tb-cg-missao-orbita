let isGameRunning = false;
let missionStartTime = 0;
window.isSatelliteFixed = false;

const CHARACTERS = {
    command: {
        name: "COMANDO [HOUSTON]",
        theme: "theme-command",
        avatar: "https://api.dicebear.com/9.x/identicon/svg?seed=MissionControl"
    },
    astronaut: {
        name: "CPT. ELENA [EVA-1]",
        theme: "theme-astronaut",
        avatar: "./img/astronaut.png"
    },
    system: {
        name: "ALERTA DE SISTEMA",
        theme: "theme-alert",
        avatar: "https://api.dicebear.com/9.x/identicon/svg?seed=SystemCritical"
    }
};

document.getElementById('start-btn').addEventListener('click', function () {
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-ui').classList.remove('hidden');

    window.isSatelliteFixed = false;

    const earth = document.getElementById('earth');
    const astronaut = document.getElementById('astronaut');
    const satellite = document.getElementById('satellite');

    earth.setAttribute('animation', 'enabled', 'true');
    astronaut.emit('start-mission');
    satellite.emit('start-mission');

    isGameRunning = true;
    missionStartTime = Date.now();
});

AFRAME.registerComponent('story-manager', {
    init: function () {
        this.uiContainer = document.getElementById('dialogue-container');
        this.charName = document.getElementById('char-name');
        this.charText = document.getElementById('char-text');
        this.charAvatar = document.getElementById('char-avatar');
        this.timerBox = document.getElementById('mission-timer');
        this.cam = document.getElementById('main-cam');
        this.endScreen = document.getElementById('end-screen');
        this.failScreen = document.getElementById('fail-screen');

        this.alertLayer = document.getElementById('alert-layer');
        this.sceneElement = document.querySelector('a-scene');

        this.timeline = [
            { time: 1, char: 'command', text: "EVA-1, aqui Houston. Verificação de rádio. Como me ouve?" },
            { time: 4, char: 'astronaut', text: "Alto e claro, Houston. Oxigênio nominal." },
            { time: 7, char: 'command', text: "Aproximando do Telstar-9 para diagnóstico." },
            { time: 10, char: 'astronaut', text: "Visual positivo do satélite. Terra continua linda daqui." },

            { time: 13, char: 'system', text: ">> AVISO: ROTAÇÃO INSTÁVEL DETECTADA.", action: "startEmergency" },

            { time: 16, char: 'astronaut', text: "Satélite girando fora de eixo. Giroscópio falhou!" },
            { time: 20, char: 'command', text: "Risco de colisão. Execute o Reset Manual!" },
            { time: 23, char: 'command', text: "CLIQUE NO SATÉLITE para estabilizar!" },

            { time: 30, char: 'astronaut', text: "Tentando alcançar o painel..." },
            { time: 34, char: 'command', text: "Aguardando confirmação do reparo..." }
        ];


        this.processedEvents = new Set();
        this.updateDialogue('command', "Link de Dados Estabelecido. Canal Seguro.");
    },

    updateDialogue: function (charKey, text) {
        const charData = CHARACTERS[charKey] || CHARACTERS.system;
        this.charName.innerText = charData.name;
        this.charText.innerText = text;
        this.charAvatar.src = charData.avatar;

        this.uiContainer.classList.remove('theme-command', 'theme-astronaut', 'theme-alert');
        this.uiContainer.classList.add(charData.theme);
    },

    tick: function () {
        if (!isGameRunning) return;

        const now = Date.now();
        const elapsed = now - missionStartTime;
        const seconds = Math.floor(elapsed / 1000);

        this.timerBox.innerText = `MET: 00:${seconds < 10 ? '0' + seconds : seconds}`;

        const MISSION_TIMEOUT_SECONDS = 40;

        if (seconds > MISSION_TIMEOUT_SECONDS) {
            this.sceneElement.classList.remove('shake-effect');
            this.alertLayer.classList.remove('alert-mode');

            document.getElementById('game-ui').classList.add('hidden');

            if (window.isSatelliteFixed) {
                this.endScreen.classList.remove('hidden');
            } else {
                this.failScreen.classList.remove('hidden');

                this.updateDialogue('system', ">> FALHA: TEMPO ESGOTADO. SISTEMA NÃO ESTABILIZADO.");
            }

            isGameRunning = false;
            return;
        }

        this.timeline.forEach((event, index) => {
            if (seconds >= event.time && !this.processedEvents.has(index)) {
                this.updateDialogue(event.char, event.text);

                if (event.action === "startEmergency") {
                    this.cam.emit('zoom-in');
                    this.sceneElement.classList.add('shake-effect');
                    this.alertLayer.classList.add('alert-mode');
                }

                this.processedEvents.add(index);
            }
        });
    }
});

AFRAME.registerComponent('satellite-handler', {
    init: function () {
        let el = this.el;
        let isFixed = false;
        let cam = document.getElementById('main-cam');

        el.addEventListener('click', function () {
            if (isFixed) return;

            const light = el.querySelector('#sat-light');
            if (light) {
                light.setAttribute('color', '#00ffff');
                light.removeAttribute('animation');
                light.setAttribute('intensity', '1.5');
            }

            el.removeAttribute('animation');
            el.setAttribute('animation', { property: 'rotation', to: '0 360 0', dur: 60000, easing: 'linear', loop: true });

            document.querySelector('a-scene').classList.remove('shake-effect');
            document.getElementById('alert-layer').classList.remove('alert-mode');

            cam.emit('zoom-out');

            const ui = document.getElementById('dialogue-container');
            const title = document.getElementById('char-name');
            const text = document.getElementById('char-text');
            const img = document.getElementById('char-avatar');

            ui.className = "dialogue-box theme-command";
            title.innerText = "SISTEMA";
            title.style.color = "#00ffff";
            text.innerText = ">> REBOOT EXECUTADO. GIROSCÓPIOS ONLINE.";
            img.src = "https://api.dicebear.com/9.x/identicon/svg?seed=SuccessData";

            window.isSatelliteFixed = true;
            isFixed = true;
        });
    }
});
