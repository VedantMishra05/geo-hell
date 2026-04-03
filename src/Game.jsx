import { useEffect, useRef } from "react";

export default function Game() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let gameOver = false;
    let shake = 0;

    const player = {
      x: canvas.width / 2,
      y: canvas.height / 2,
      radius: 12,
      angle: 0,
      vx: 0,
      vy: 0,
      speed: 0.5,
      hp: 3,
      invincible: 0
    };

    const bullets = [];
    const enemyBullets = [];
    const enemies = [];
    const particles = [];

    let keys = {};
    let mouse = { x: player.x, y: player.y };

    let lastSpawn = 0;
    let difficulty = 1;

    // ===== INPUT =====
    window.addEventListener("keydown", (e) => (keys[e.key] = true));
    window.addEventListener("keyup", (e) => (keys[e.key] = false));

    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener("click", () => {
      if (gameOver) return;

      const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

      bullets.push({
        x: player.x,
        y: player.y,
        dx: Math.cos(angle) * 7,
        dy: Math.sin(angle) * 7,
        life: 100
      });
    });

    function distance(a, b) {
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    function spawnEnemy() {
      const r = Math.random();
      let type = "chaser";
      if (r > 0.6) type = "shooter";
      if (r > 0.85) type = "spinner";

      enemies.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: 18 + Math.random() * 6,
        speed: 1 + Math.random(),
        type,
        cooldown: 0,
        angle: 0
      });
    }

    function spawnParticles(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        particles.push({
          x,
          y,
          dx: (Math.random() - 0.5) * 4,
          dy: (Math.random() - 0.5) * 4,
          life: 30,
          color
        });
      }
    }

    function drawTriangle(x, y, angle, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(-10, 8);
      ctx.lineTo(-10, -8);
      ctx.closePath();

      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 15;
      ctx.fill();

      ctx.restore();
    }

    function drawSquare(x, y, size, color) {
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }

    function drawHex(x, y, r, color) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = x + r * Math.cos(a);
        const py = y + r * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fill();
    }

    function animate(time) {
      requestAnimationFrame(animate);

      // ===== SCREEN SHAKE =====
      let offsetX = 0,
        offsetY = 0;
      if (shake > 0) {
        offsetX = (Math.random() - 0.5) * shake;
        offsetY = (Math.random() - 0.5) * shake;
        shake *= 0.9;
      }

      ctx.setTransform(1, 0, 0, 1, offsetX, offsetY);

      if (gameOver) {
        ctx.fillStyle = "black";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        ctx.fillText("GAME OVER", canvas.width / 2 - 120, canvas.height / 2);
        return;
      }

      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // ===== PLAYER =====
      if (keys["w"] || keys["ArrowUp"]) player.vy -= player.speed;
      if (keys["s"] || keys["ArrowDown"]) player.vy += player.speed;
      if (keys["a"] || keys["ArrowLeft"]) player.vx -= player.speed;
      if (keys["d"] || keys["ArrowRight"]) player.vx += player.speed;

      player.vx *= 0.9;
      player.vy *= 0.9;

      player.x += player.vx;
      player.y += player.vy;

      player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

      if (player.invincible > 0) player.invincible--;

      drawTriangle(
        player.x,
        player.y,
        player.angle,
        player.invincible > 0 ? "gray" : "white"
      );

      // ===== PLAYER BULLETS =====
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];

        // trail
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.dx * 2, b.y - b.dy * 2);
        ctx.strokeStyle = "cyan";
        ctx.stroke();

        b.x += b.dx;
        b.y += b.dy;
        b.life--;

        if (b.life <= 0) bullets.splice(i, 1);
      }

      // ===== ENEMY BULLETS =====
      for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const b = enemyBullets[i];

        ctx.beginPath();
        ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "orange";
        ctx.shadowColor = "orange";
        ctx.shadowBlur = 10;
        ctx.fill();

        b.x += b.dx;
        b.y += b.dy;

        if (distance(b, player) < player.radius && player.invincible <= 0) {
          player.hp--;
          player.invincible = 60;
          shake = 10;
          spawnParticles(player.x, player.y, "white", 20);

          if (player.hp <= 0) gameOver = true;
        }
      }

      // ===== ENEMIES =====
      for (let ei = enemies.length - 1; ei >= 0; ei--) {
        const e = enemies[ei];

        if (e.type === "chaser") {
          const a = Math.atan2(player.y - e.y, player.x - e.x);
          e.x += Math.cos(a) * e.speed;
          e.y += Math.sin(a) * e.speed;
          drawSquare(e.x, e.y, 28, "red");
        }

        if (e.type === "shooter") {
          e.cooldown--;
          if (e.cooldown <= 0) {
            const a = Math.atan2(player.y - e.y, player.x - e.x);
            enemyBullets.push({
              x: e.x,
              y: e.y,
              dx: Math.cos(a) * 3,
              dy: Math.sin(a) * 3
            });
            e.cooldown = 120;
          }
          drawHex(e.x, e.y, 18, "yellow");
        }

        if (e.type === "spinner") {
          e.cooldown--;
          if (e.cooldown <= 0) {
            e.angle += 0.3;

            for (let i = 0; i < 4; i++) {
              const a = e.angle + (i * Math.PI * 2) / 4;
              enemyBullets.push({
                x: e.x,
                y: e.y,
                dx: Math.cos(a) * 2,
                dy: Math.sin(a) * 2
              });
            }

            e.cooldown = 60;
          }
          drawHex(e.x, e.y, 20, "purple");
        }

        // collision
        for (let bi = bullets.length - 1; bi >= 0; bi--) {
          if (distance(e, bullets[bi]) < e.radius) {
            spawnParticles(e.x, e.y, "red", 15);
            shake = 5;
            enemies.splice(ei, 1);
            bullets.splice(bi, 1);
            break;
          }
        }
      }

      // ===== PARTICLES =====
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 2, 2);

        p.x += p.dx;
        p.y += p.dy;
        p.life--;

        if (p.life <= 0) particles.splice(i, 1);
      }

      // ===== UI =====
      ctx.fillStyle = "white";
      ctx.fillText("HP: " + player.hp, 20, 30);

      // ===== SPAWN =====
      if (time - lastSpawn > 1000 / difficulty) {
        spawnEnemy();
        lastSpawn = time;
        difficulty = Math.min(difficulty + 0.01, 3);
      }
    }

    animate(0);
  }, []);

  return <canvas ref={canvasRef} style={{ display: "block" }} />;
}