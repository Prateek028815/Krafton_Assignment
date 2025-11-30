// client/src/main.js
console.log('main.js loaded!');

const statusDiv = document.getElementById('status');   // small text in left panel
const logDiv = document.getElementById('log');         // log area in left panel
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
// Green "START GAME" bar at top (id="startBar" in HTML)
const startBar = document.getElementById('startBar');
// Score strip spans
const p1ScoreSpan = document.getElementById('p1Score');
const p2ScoreSpan = document.getElementById('p2Score');

let players = new Map();
let coins = [];
let ws;

// ----------------- LOGGING -----------------

function log(message) {
    const timestamp = new Date().toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit', 
        fractionalSecondDigits: 3 
    });
    logDiv.innerHTML += `[${timestamp}] ${message}<br>`;
    logDiv.scrollTop = logDiv.scrollHeight;
}

// ----------------- RENDERING -----------------

function drawPlayer(player) {
    ctx.save();
    ctx.fillStyle = player.color;
    ctx.shadowColor = player.color;
    ctx.shadowBlur = 18;
    
    ctx.beginPath();
    ctx.arc(player.x, player.y, 16, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

function drawCoin(coin) {
    ctx.save();
    ctx.fillStyle = '#ffcc33';
    ctx.shadowColor = '#ffcc33';
    ctx.shadowBlur = 14;
    
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 9, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

function render() {
    // Clear canvas; background is CSS
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw coins
    coins.forEach(coin => drawCoin(coin));

    // Draw players
    for (let player of players.values()) {
        drawPlayer(player);
    }

    requestAnimationFrame(render);
}

// ----------------- WEBSOCKET -----------------

log('Client starting...');

ws = new WebSocket('ws://localhost:8080');

ws.onopen = () => {
    statusDiv.textContent = 'Connected. Press START GAME.';
    log('WebSocket opened - input enabled');
    requestAnimationFrame(sendInput);
};

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    if (data.type === 'PLAYER_JOINED') {
        if (data.players) {
            data.players.forEach(p => players.set(p.id, p));
            log('Players initialized: ' + data.players.map(p => p.name).join(', '));
        } else {
            players.set(data.player.id, data.player);
            log(`Player joined: ${data.player.name}`);
        }
    } else if (data.type === 'PLAYER_LEFT') {
        log(`Player left: ${data.playerId}`);
        players.delete(data.playerId);
    } else if (data.type === 'GAME_STATE') {
        // update local state
        data.players.forEach(p => players.set(p.id, p));
        coins = data.coins || [];
        statusDiv.textContent = `Game status: ${data.gameStatus}`;

        // update score strip
        const p1 = data.players.find(p => p.name === 'Player 1');
        const p2 = data.players.find(p => p.name === 'Player 2');
        if (p1 && p1ScoreSpan) {
            p1ScoreSpan.textContent = String(p1.score).padStart(2, '0');
        }
        if (p2 && p2ScoreSpan) {
            p2ScoreSpan.textContent = String(p2.score).padStart(2, '0');
        }
    } else if (data.type === 'GAME_START') {
        log('🎮 GAME STARTED!');
        statusDiv.textContent = 'Game in progress...';
        // remove any old winner overlay when a new game starts
        const existing = document.getElementById('winner-overlay');
        if (existing) existing.remove();
    } else if (data.type === 'GAME_OVER') {
        const { winnerName, finalScores } = data;
        log(`GAME OVER! Winner: ${winnerName}`);
        statusDiv.textContent = `Game over! Winner: ${winnerName}`;

        // remove existing overlay if any
        const old = document.getElementById('winner-overlay');
        if (old) old.remove();

        // create centered overlay
        const overlay = document.createElement('div');
        overlay.id = 'winner-overlay';
        overlay.innerHTML = `
          <div class="winner-box">
            <div class="winner-title">Winner Winner</div>
            <div class="winner-main">Chicken Dinner!</div>
            <div class="winner-name">${winnerName}</div>
            <div class="winner-scores">
              ${finalScores.map(p => `${p.name}: ${p.score}`).join('<br>')}
            </div>
            <div class="winner-hint">(Press START GAME to play again)</div>
            <button class="winner-close">Close</button>
          </div>
        `;
        document.body.appendChild(overlay);

        const closeBtn = overlay.querySelector('.winner-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                overlay.remove();
            });
        }
    }
};

ws.onclose = () => {
    statusDiv.textContent = 'Disconnected from server';
    log('WebSocket closed');
};

ws.onerror = () => {
    log('WebSocket error occurred');
};

// ----------------- START BAR -----------------

if (startBar) {
    startBar.addEventListener('click', () => {
        if (!ws || ws.readyState !== WebSocket.OPEN) return;
        // remove winner overlay when restarting
        const existing = document.getElementById('winner-overlay');
        if (existing) existing.remove();
        ws.send(JSON.stringify({ type: 'START_GAME', timestamp: Date.now() }));
        log('Start/Restart requested');
    });
}

// ----------------- INPUT HANDLING -----------------

const keys = {};
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});
document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

let lastInputTime = 0;
const INPUT_RATE = 50; // ms

function sendInput() {
    const now = Date.now();
    if (!ws || ws.readyState !== WebSocket.OPEN) {
        requestAnimationFrame(sendInput);
        return;
    }
    if (now - lastInputTime < INPUT_RATE) {
        requestAnimationFrame(sendInput);
        return;
    }

    const p1 = Array.from(players.values()).find(p => p.name === 'Player 1');
    const p2 = Array.from(players.values()).find(p => p.name === 'Player 2');

    // Player 1: WASD
    if (p1) {
        let dx1 = 0, dy1 = 0;
        if (keys['w'] || keys['W']) dy1 -= 1;
        if (keys['s'] || keys['S']) dy1 += 1;
        if (keys['a'] || keys['A']) dx1 -= 1;
        if (keys['d'] || keys['D']) dx1 += 1;
        if (dx1 !== 0 && dy1 !== 0) {
            dx1 *= 0.707;
            dy1 *= 0.707;
        }
        if (dx1 !== 0 || dy1 !== 0) {
            ws.send(JSON.stringify({
                type: 'INPUT',
                playerId: p1.id,
                direction: { dx: dx1, dy: dy1 },
                timestamp: now
            }));
        }
    }

    // Player 2: Arrow keys
    if (p2) {
        let dx2 = 0, dy2 = 0;
        if (keys['ArrowUp']) dy2 -= 1;
        if (keys['ArrowDown']) dy2 += 1;
        if (keys['ArrowLeft']) dx2 -= 1;
        if (keys['ArrowRight']) dx2 += 1;
        if (dx2 !== 0 && dy2 !== 0) {
            dx2 *= 0.707;
            dy2 *= 0.707;
        }
        if (dx2 !== 0 || dy2 !== 0) {
            ws.send(JSON.stringify({
                type: 'INPUT',
                playerId: p2.id,
                direction: { dx: dx2, dy: dy2 },
                timestamp: now
            }));
        }
    }

    lastInputTime = now;
    requestAnimationFrame(sendInput);
}

// ----------------- START RENDER LOOP -----------------

render();
