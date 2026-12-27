// 여는 장면을 canvas 에 그린다: 추첨통이 떨어져 돌고, 공 여섯 개가 팡 튀어나와 자리에 앉고, 마지막에 통이 터진다.
// 화면 글자(인사 · 응원 문구)는 React 가 그리고, 여기서는 언제 터졌는지만 알린다.
const COLORS = ["#fbc400", "#69c8f2", "#ff8a80", "#c3c7cc", "#b0d840"];
const CONFETTI = ["#ffd31a", "#ff5c8a", "#69c8f2", "#b0d840", "#ffffff", "#ff8a3c"];
const FIRST = 850;
const GAP = 460;
const FLIGHT = 620;
const FINALE = FIRST + 6 * GAP + 350;
const SHOW_MS = FINALE + 2300;
const colorOf = (n) => COLORS[Math.floor((n - 1) / 10)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
/** onBang 은 공이 튀어나올 때(0~5)와 통이 터질 때(6) 불린다. 돌려준 함수를 부르면 멈춘다. */
function playBallShow(canvas, numbers, onBang) {
    const ctx = canvas.getContext("2d");
    const ratio = Math.min(2, devicePixelRatio || 1);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    canvas.width = W * ratio;
    canvas.height = H * ratio;
    const font = getComputedStyle(canvas).fontFamily;
    const drum = { x: W / 2, y: H * 0.36, r: Math.min(W * 0.31, H * 0.17) };
    const size = drum.r * 0.2;
    const slotR = Math.min(26, (W - 40) / 13);
    const slots = numbers.map((_, i) => ({ x: W / 2 + (i - 2.5) * slotR * 2.12, y: H * 0.8 }));
    const others = Array.from({ length: 45 }, (_, i) => i + 1).filter((n) => !numbers.includes(n)).sort(() => Math.random() - 0.5).slice(0, 14);
    let inside = [...numbers, ...others].map((n) => ({ n, x: rand(-0.5, 0.5) * drum.r, y: rand(-0.5, 0.5) * drum.r, vx: 0, vy: 0, a: 0 }));
    const flying = [];
    let loose = [];
    let bits = [];
    let rings = [];
    let words = [];
    let shake = 0;
    let step = 0;
    let frame = 0;
    let last = performance.now();
    const start = last;
    function burst(x, y, count, power, colors, hearts = 0) {
        for (let i = 0; i < count + hearts; i++) {
            const angle = rand(0, Math.PI * 2);
            const speed = power * rand(0.25, 1);
            const kind = i >= count ? "heart" : i % 3 ? "paper" : "spark";
            bits.push({
                kind, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - power * 0.35, a: rand(0, 6), va: rand(-9, 9),
                size: kind === "heart" ? rand(9, 17) : rand(4, 9), color: kind === "heart" ? pick(["#ff5c8a", "#ff8fb1", "#ffffff"]) : pick(colors), life: rand(0.9, 2), age: 0,
            });
        }
    }
    function launch(i) {
        const n = numbers[i];
        inside = inside.filter((b) => b.n !== n);
        flying.push({ n, from: performance.now(), side: i % 2 ? 1 : -1, landed: false });
        const top = drum.y - drum.r;
        burst(drum.x, top, 34, 620, [colorOf(n), "#ffffff", "#ffd31a"], 4);
        rings.push({ x: drum.x, y: top, age: 0, color: colorOf(n), reach: 150 });
        words.push({ x: drum.x + (i % 2 ? -1 : 1) * drum.r * 0.95, y: top + 6, age: 0, tilt: i % 2 ? -0.2 : 0.2, big: false });
        for (const b of inside) {
            b.vx += rand(-500, 500);
            b.vy += rand(-700, 100);
        }
        shake = 9;
        onBang(i);
    }
    function explode() {
        loose = inside.map((b) => {
            const angle = Math.atan2(b.y, b.x) + rand(-0.3, 0.3);
            const speed = rand(700, 1250);
            return { ...b, x: drum.x + b.x, y: drum.y + b.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 350 };
        });
        inside = [];
        burst(drum.x, drum.y, 110, 950, CONFETTI, 26);
        burst(0, H * 0.72, 40, 900, CONFETTI, 6);
        burst(W, H * 0.72, 40, 900, CONFETTI, 6);
        for (const [reach, color] of [[420, "#ffffff"], [300, "#ffd31a"], [190, "#ff5c8a"]])
            rings.push({ x: drum.x, y: drum.y, age: 0, color, reach });
        words.push({ x: drum.x, y: drum.y, age: 0, tilt: -0.06, big: true });
        shake = 22;
        onBang(6);
    }
    function drawBall(n, x, y, r, a) {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = colorOf(n);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#ffffff66";
        ctx.beginPath();
        ctx.ellipse(-r * 0.32, -r * 0.42, r * 0.3, r * 0.18, -0.6, 0, 7);
        ctx.fill();
        ctx.rotate(a);
        ctx.fillStyle = "#1b1b1b";
        ctx.font = `${r * 0.95}px ${font}`;
        ctx.fillText(String(n), 0, r * 0.06);
        ctx.restore();
    }
    function tumble(dt, fury) {
        for (const b of inside) {
            b.vx += (-b.y * 34 * fury + rand(-2600, 2600) * fury) * dt;
            b.vy += (b.x * 34 * fury + rand(-2600, 2600) * fury + 700) * dt;
            b.vx *= 0.985;
            b.vy *= 0.985;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.a += (b.vx * dt) / size;
        }
        for (let round = 0; round < 2; round++) {
            for (let i = 0; i < inside.length; i++) {
                for (let j = i + 1; j < inside.length; j++) {
                    const [p, q] = [inside[i], inside[j]];
                    const [dx, dy] = [q.x - p.x, q.y - p.y];
                    const d = Math.hypot(dx, dy) || 1;
                    const gap = (size * 2 - d) / 2;
                    if (gap <= 0)
                        continue;
                    p.x -= (dx / d) * gap;
                    p.y -= (dy / d) * gap;
                    q.x += (dx / d) * gap;
                    q.y += (dy / d) * gap;
                    [p.vx, q.vx] = [q.vx * 0.9, p.vx * 0.9];
                    [p.vy, q.vy] = [q.vy * 0.9, p.vy * 0.9];
                }
            }
            for (const b of inside) {
                const d = Math.hypot(b.x, b.y);
                const limit = drum.r - size;
                if (d <= limit)
                    continue;
                const [ux, uy] = [b.x / d, b.y / d];
                [b.x, b.y] = [ux * limit, uy * limit];
                const out = b.vx * ux + b.vy * uy;
                if (out > 0) {
                    b.vx -= 1.8 * out * ux;
                    b.vy -= 1.8 * out * uy;
                }
            }
        }
    }
    function drawDrum(t) {
        // 떨어져 내려와 한 번 출렁인다
        const drop = Math.min(1, t / 420);
        const y = drum.y - (1 - drop * drop) * H * 0.6;
        const land = Math.max(0, t - 420);
        const squash = Math.exp(-land / 130) * Math.cos(land / 45) * (drop === 1 ? 0.16 : 0);
        const throb = 1 + Math.sin(t / 60) * 0.012;
        ctx.save();
        ctx.translate(drum.x, y);
        ctx.scale((1 + squash) * throb, (1 - squash) * throb);
        const glass = ctx.createRadialGradient(-drum.r * 0.35, -drum.r * 0.45, 4, 0, 0, drum.r);
        glass.addColorStop(0, "#ffffff");
        glass.addColorStop(0.45, "#d9e9ff");
        glass.addColorStop(1, "#a9cbff");
        ctx.fillStyle = glass;
        ctx.beginPath();
        ctx.arc(0, 0, drum.r + 4, 0, 7);
        ctx.fill();
        for (const b of inside)
            drawBall(b.n, b.x, b.y, size, b.a);
        ctx.restore();
    }
    function drawFlying(now) {
        ctx.fillStyle = "#ffffff22";
        for (const s of slots) {
            ctx.beginPath();
            ctx.arc(s.x, s.y, slotR, 0, 7);
            ctx.fill();
        }
        flying.forEach((f, i) => {
            const slot = slots[i];
            const t = Math.min(1, (now - f.from) / FLIGHT);
            if (t === 1) {
                if (!f.landed) {
                    f.landed = true;
                    burst(slot.x, slot.y, 12, 330, [colorOf(f.n), "#ffffff"]);
                    rings.push({ x: slot.x, y: slot.y, age: 0, color: "#ffffff", reach: 60 });
                    shake = Math.max(shake, 4);
                }
                const since = now - f.from - FLIGHT;
                const bounce = 1 + Math.exp(-since / 140) * Math.cos(since / 40) * 0.35;
                drawBall(f.n, slot.x, slot.y, slotR * bounce, 0);
                return;
            }
            // 보는 사람 쪽으로 크게 튀어나왔다가 자리로 떨어진다
            const from = { x: drum.x, y: drum.y - drum.r };
            const over = { x: drum.x + f.side * W * 0.42, y: -H * 0.12 };
            const u = 1 - t;
            const x = u * u * from.x + 2 * u * t * over.x + t * t * slot.x;
            const y = u * u * from.y + 2 * u * t * over.y + t * t * slot.y;
            const r = slotR * (1 + Math.sin(t * Math.PI) * 1.5);
            bits.push({ kind: "spark", x, y, vx: rand(-40, 40), vy: rand(-40, 40), a: 0, va: 0, size: rand(3, 7), color: colorOf(f.n), life: 0.45, age: 0 });
            drawBall(f.n, x, y, r, t * f.side * 9);
        });
    }
    function drawBits(dt) {
        bits = bits.filter((b) => (b.age += dt) < b.life && b.y < H + 30);
        for (const b of bits) {
            b.vy += (b.kind === "heart" ? 260 : 900) * dt;
            b.vx *= 0.975;
            b.vy *= 0.985;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.a += b.va * dt;
            ctx.save();
            ctx.globalAlpha = Math.min(1, (b.life - b.age) * 3);
            ctx.translate(b.x, b.y);
            ctx.fillStyle = b.color;
            if (b.kind === "paper") {
                ctx.rotate(b.a);
                ctx.scale(1, Math.cos(b.a * 1.7));
                ctx.fillRect(-b.size / 2, -b.size, b.size, b.size * 2);
            }
            else if (b.kind === "heart") {
                const s = b.size;
                ctx.rotate(Math.sin(b.a) * 0.35);
                ctx.beginPath();
                ctx.moveTo(0, s * 0.9);
                ctx.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.7, -s * 1.2, 0, -s * 0.35);
                ctx.bezierCurveTo(s * 0.7, -s * 1.2, s * 1.5, -s * 0.2, 0, s * 0.9);
                ctx.fill();
            }
            else {
                ctx.beginPath();
                ctx.arc(0, 0, b.size / 2, 0, 7);
                ctx.fill();
            }
            ctx.restore();
        }
    }
    function drawRingsAndWords(dt) {
        rings = rings.filter((r) => (r.age += dt) < 0.5);
        for (const r of rings) {
            const t = r.age / 0.5;
            ctx.globalAlpha = 1 - t;
            ctx.strokeStyle = r.color;
            ctx.lineWidth = 12 * (1 - t) + 1;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.reach * (1 - (1 - t) ** 3), 0, 7);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        words = words.filter((w) => (w.age += dt) < (w.big ? 0.75 : 0.42));
        for (const w of words) {
            const grow = 1 - Math.exp(-w.age * 22);
            ctx.save();
            ctx.translate(w.x, w.y);
            ctx.rotate(w.tilt);
            ctx.scale(grow, grow);
            ctx.font = `${w.big ? 96 : 46}px ${font}`;
            ctx.lineJoin = "round";
            ctx.lineWidth = w.big ? 18 : 10;
            ctx.strokeStyle = "#14306f";
            ctx.strokeText("팡!", 0, 0);
            ctx.fillStyle = w.big ? "#ffd31a" : "#ffffff";
            ctx.fillText("팡!", 0, 0);
            ctx.restore();
        }
    }
    function loop(now) {
        const dt = Math.min(0.033, (now - last) / 1000);
        last = now;
        const t = now - start;
        while (step < 6 && t >= FIRST + step * GAP)
            launch(step++);
        if (step === 6 && t >= FINALE) {
            step++;
            explode();
        }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        shake *= Math.exp(-dt * 9);
        ctx.translate(rand(-shake, shake), rand(-shake, shake));
        if (step <= 6) {
            tumble(dt, Math.min(1.5, 0.3 + t / 900));
            drawDrum(t);
        }
        drawFlying(now);
        for (const b of loose) {
            b.vy += 1300 * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.a += b.vx * dt * 0.02;
            drawBall(b.n, b.x, b.y, size * (1.4 + ((now - start - FINALE) / 1000) * 1.6), b.a);
        }
        drawBits(dt);
        drawRingsAndWords(dt);
        if (t < SHOW_MS)
            frame = requestAnimationFrame(loop);
    }
    // canvas 는 글꼴을 기다려 주지 않는다
    document.fonts.load(`20px ${font}`, "팡!0123456789").catch(() => { });
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
}
