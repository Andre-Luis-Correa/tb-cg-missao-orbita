let isGameRunning = false;
let missionStartTime = 0;

// Botão Iniciar
document.getElementById('start-btn').addEventListener('click', function() {
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-ui').classList.remove('hidden');
    
    // Seleciona os elementos
    const earth = document.getElementById('earth');
    const clouds = document.getElementById('clouds'); // Nova referência
    const travelGroup = document.getElementById('travel-group');
    const astronaut = document.getElementById('astronaut');
    const satellite = document.getElementById('satellite');

    // Inicia Animações
    earth.setAttribute('animation', 'enabled', 'true');
    if(clouds) clouds.setAttribute('animation', 'enabled', 'true'); // Inicia nuvens
    travelGroup.setAttribute('animation', 'enabled', 'true');

    // Dispara eventos
    astronaut.emit('start-mission');
    satellite.emit('start-mission');

    isGameRunning = true;
    missionStartTime = Date.now();
});

// --- CONFIGURAÇÃO DOS PERSONAGENS ---
const CHARACTERS = {
    command: {
        name: "COMANDO ORBITAL",
        theme: "theme-command",
        avatar: "https://api.dicebear.com/9.x/identicon/svg?seed=OrbitStation" 
    },
    astronaut: {
        name: "CAPITÃ ELENA",
        theme: "theme-astronaut",
        avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=CaptainElena&eyebrows=default&eyes=default&mouth=smile" 
    },
    system: {
        name: "SISTEMA DE ALERTA",
        theme: "theme-alert",
        avatar: "https://api.dicebear.com/9.x/identicon/svg?seed=SystemFailure"
    }
};

AFRAME.registerComponent('story-manager', {
    init: function () {
        this.uiContainer = document.getElementById('dialogue-container');
        this.charName = document.getElementById('char-name');
        this.charText = document.getElementById('char-text');
        this.charAvatar = document.getElementById('char-avatar');
        this.timerBox = document.getElementById('mission-timer');
        this.cam = document.getElementById('main-cam');
        this.endScreen = document.getElementById('end-screen');
        
        // ROTEIRO
        this.timeline = [
            { time: 1, char: 'command', text: "Estação Alpha para Capitã Elena. Iniciando telemetria do Setor 7." },
            { time: 6, char: 'command', text: "Sistemas nominais. A rotação da Terra está perfeita hoje." },
            { time: 11, char: 'astronaut', text: "Câmbio, Alpha. Estou em posição. O silêncio aqui fora é... absoluto." },
            { time: 16, char: 'system', text: "RADAR DE PROXIMIDADE: DETECTADA ANOMALIA EM ROTA DE COLISÃO." },
            { time: 19, char: 'astronaut', text: "Visualizei! É um drone de comunicação antigo. Ele perdeu o controle!" },
            { time: 23, char: 'command', text: "PERIGO IMINENTE. Capitã, use o override manual agora! Clique no alvo!" },
            { time: 32, char: 'astronaut', text: "Procedimento executado... Por um segundo, achei que não conseguiria.", action: "zoomIn" },
            { time: 40, char: 'command', text: "Sinal estabilizado. Essa foi perto, Capitã. Respire fundo.", action: "zoomOut" },
            { time: 48, char: 'astronaut', text: "Batimentos normalizando. Iniciando retorno à câmara de descompressão." },
            { time: 55, char: 'command', text: "Missão cumprida, Elena. Bem-vinda de volta." }
        ];
        
        this.processedEvents = new Set();
        this.updateDialogue('command', "Link de Dados Estabelecido.");
    },

    updateDialogue: function(charKey, text) {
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
        
        this.timerBox.innerText = `T+ 00:${seconds < 10 ? '0' + seconds : seconds}`;

        if (seconds > 59) {
            this.endScreen.classList.remove('hidden');
            document.getElementById('game-ui').classList.add('hidden');
            isGameRunning = false;
            return;
        }

        this.timeline.forEach((event, index) => {
            if (seconds >= event.time && !this.processedEvents.has(index)) {
                this.updateDialogue(event.char, event.text);
                if (event.action === "zoomIn") this.cam.emit('zoom-in'); 
                if (event.action === "zoomOut") this.cam.emit('zoom-out');
                this.processedEvents.add(index);
            }
        });
    }
});

// --- INTERAÇÃO SATÉLITE (Atualizado para Modelo 3D) ---
AFRAME.registerComponent('satellite-handler', {
    init: function () {
        let el = this.el;
        let isFixed = false;

        // Adiciona a rotação inicial de "pane" (caótica) diretamente no componente para facilitar controle
        el.setAttribute('animation__rotate', {
            property: 'rotation',
            to: '360 360 360',
            dur: 5000,
            easing: 'linear',
            loop: true
        });

        el.addEventListener('click', function () {
            if (isFixed) return;
            
            // 1. Acha a luz de status dentro do modelo
            const light = el.querySelector('#sat-light');
            
            if(light) {
                // Muda para VERDE (Sucesso)
                light.setAttribute('color', '#00ff99');
                // Para de piscar (remove animação de intensidade)
                light.removeAttribute('animation');
                light.setAttribute('intensity', '2'); // Deixa aceso fixo
            }
            
            // 2. Corrige a rotação (Suave e estável)
            el.removeAttribute('animation__rotate'); 
            el.setAttribute('animation__fixed', { 
                property: 'rotation', 
                to: '0 360 0', 
                dur: 20000, // Gira bem devagar agora
                easing: 'linear', 
                loop: true 
            });

            // 3. Feedback na UI (Texto)
            const ui = document.getElementById('dialogue-container');
            const title = document.getElementById('char-name');
            const text = document.getElementById('char-text');
            const img = document.getElementById('char-avatar');

            ui.className = "dialogue-box theme-command"; // Tema verde
            ui.style.borderColor = "#00ff99";
            title.innerText = "SISTEMA";
            text.innerText = "SISTEMAS ONLINE. CONEXÃO ESTÁVEL.";
            img.src = "https://api.dicebear.com/9.x/identicon/svg?seed=SuccessData";

            isFixed = true;
        });
    }
});