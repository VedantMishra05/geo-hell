# 🎮 Geometric Hell — React Bullet Hell Game

## 📌 Overview

**Geometric Hell** is a fast-paced 2D bullet hell shooter built using **React + HTML5 Canvas**.  
The game emphasizes smooth gameplay, geometric visuals, and real-time rendering without relying on React state for performance-critical logic.

---

## 🚀 Features

### 🎮 Gameplay

- WASD / Arrow key movement
- Mouse-based aiming and shooting
- Increasing difficulty over time
- Score-based progression

### 👾 Enemy Types

- **Chaser (Square)**  
  Moves directly toward the player

- **Shooter (Hexagon)**  
  Fires bullets at intervals

- **Spinner (Purple Hexagon)**  
  Emits radial bullet patterns (bullet hell mechanic)

---

### 💥 Game Feel (Juice)

- Screen shake on damage
- Particle explosion effects
- Bullet trails
- Glow effects for neon-style visuals

---

### 🧠 Systems Implemented

- Real-time game loop (`requestAnimationFrame`)
- Collision detection system
- Enemy spawning + difficulty scaling
- Health + invincibility frames
- State-based UI system

---

## 🧩 Game Flow

### States

- `menu` → Start screen  
- `playing` → Active gameplay  
- `gameover` → End screen with restart  


---

## 🕹 Controls

| Action        | Input         |
|--------------|--------------|
| Move         | W / A / S / D |
| Aim          | Mouse         |
| Shoot        | Mouse Click   |
| Start/Restart| Mouse Click   |

---

## 🏗 Architecture

### 🔁 Game Loop

- Runs using `requestAnimationFrame`
- Handles updates and rendering every frame

### 🧠 Separation of Concerns

- React → UI mounting only  
- Canvas → Game rendering + logic  

---

### ⚙️ Core Systems

#### 1. Player System

- Position, velocity, rotation  
- Health and invincibility logic  

#### 2. Enemy System

- Multiple enemy behaviors  
- Cooldown-based attacks  

#### 3. Bullet System

- Player bullets  
- Enemy bullets  
- Lifetime and movement  

#### 4. Collision System

- Bullet ↔ Enemy  
- Enemy ↔ Player  
- Bullet ↔ Player  

#### 5. Effects System

- Particles  
- Screen shake  
- Visual feedback  

#### 6. UI System

- Score display  
- Health bar  
- Menu & Game Over screens  

---

## 📊 Difficulty System

- Enemy spawn rate increases over time  
- Difficulty is capped to prevent impossible gameplay  

```js
difficulty = Math.min(difficulty + 0.01, 3);