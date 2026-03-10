import './style.css'
import * as THREE from 'three'
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x87ceeb)
scene.fog = new THREE.Fog(0x87ceeb, 0, 80)

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  200,
)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
document.body.appendChild(renderer.domElement)

scene.add(camera)

scene.add(new THREE.AmbientLight(0xffffff, 0.35))
const sun = new THREE.DirectionalLight(0xffffff, 0.9)
sun.position.set(10, 20, 10)
sun.castShadow = true
scene.add(sun)

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: 0x3b7d3b }),
)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

const boxes = []
const upgradeStationPos = new THREE.Vector3()
function addBox(x, y, z, w, h, d, color = 0x888888) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color }),
  )
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.userData.halfSize = new THREE.Vector3(w * 0.5, h * 0.5, d * 0.5)
  scene.add(mesh)
  boxes.push(mesh)
}

function addTree(x, z, trunkH = 2.2, crownR = 1.6) {
  const tree = new THREE.Group()

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.45, trunkH, 10),
    new THREE.MeshStandardMaterial({ color: 0x6b4423 }),
  )
  trunk.position.set(x, trunkH * 0.5, z)
  trunk.castShadow = true
  trunk.receiveShadow = true
  trunk.userData.halfSize = new THREE.Vector3(0.45, trunkH * 0.5, 0.45)

  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(crownR, crownR * 1.9, 12),
    new THREE.MeshStandardMaterial({ color: 0x2f8f46 }),
  )
  crown.position.set(x, trunkH + crownR * 0.85, z)
  crown.castShadow = true
  crown.receiveShadow = true

  const crownTop = new THREE.Mesh(
    new THREE.ConeGeometry(crownR * 0.72, crownR * 1.35, 12),
    new THREE.MeshStandardMaterial({ color: 0x36a651 }),
  )
  crownTop.position.set(x, trunkH + crownR * 1.55, z)
  crownTop.castShadow = true
  crownTop.receiveShadow = true

  tree.add(trunk)
  tree.add(crown)
  tree.add(crownTop)
  scene.add(tree)
  boxes.push(trunk)
}

function addUpgradeStation(x, z) {
  const station = new THREE.Group()

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 2.5, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x2d333f, metalness: 0.55, roughness: 0.35 }),
  )
  body.position.set(x, 1.25, z)

  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.95, 1.45, 22),
    new THREE.MeshStandardMaterial({ color: 0x49566a, metalness: 0.6, roughness: 0.3 }),
  )
  topCap.rotation.z = Math.PI * 0.5
  topCap.position.set(x, 2.4, z)

  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.55, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x3cc7ff, emissive: 0x0e4b67, emissiveIntensity: 0.8 }),
  )
  panel.position.set(x, 1.34, z + 0.76)

  const moduleLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.42, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x88ff70, emissive: 0x2b6b20, emissiveIntensity: 0.55 }),
  )
  moduleLeft.position.set(x - 0.47, 0.58, z + 0.75)

  const moduleRight = moduleLeft.clone()
  moduleRight.position.x = x + 0.47

  const intake = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.1, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xe6e6e6, metalness: 0.85, roughness: 0.2 }),
  )
  intake.position.set(x, 2.06, z + 0.77)

  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.45, 12),
    new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.2 }),
  )
  antenna.position.set(x, 3.0, z)

  const antennaTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xffd44a, emissive: 0x6b540f, emissiveIntensity: 0.7 }),
  )
  antennaTip.position.set(x, 3.26, z)

  station.add(body)
  station.add(topCap)
  station.add(panel)
  station.add(moduleLeft)
  station.add(moduleRight)
  station.add(intake)
  station.add(antenna)
  station.add(antennaTip)
  station.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true
      obj.receiveShadow = true
    }
  })
  scene.add(station)
  upgradeStationPos.set(x, 0, z)

  body.userData.halfSize = new THREE.Vector3(0.9, 1.2, 0.7)
  boxes.push(body)
}

addBox(0, 1, -20, 40, 2, 1)
addBox(-20, 1, 0, 1, 2, 40)
addBox(20, 1, 0, 1, 2, 40)
addBox(0, 1, 20, 40, 2, 1)
addUpgradeStation(18.5, -18.5)

addTree(-6, -6)
addTree(8, -10, 2.4, 1.7)
addTree(2, 5, 2.1, 1.5)
addTree(-11, 2, 2.6, 1.9)
addTree(11, 7, 2.3, 1.6)

const targets = []
function addTarget(x, y, z) {
  const target = new THREE.Group()

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.26, 0.85, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0x335c9a }),
  )
  torso.position.set(0, 1.05, 0)

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xe3b58f }),
  )
  head.position.set(0, 1.8, 0)

  const leftLeg = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.45, 5, 10),
    new THREE.MeshStandardMaterial({ color: 0x2f2f2f }),
  )
  leftLeg.position.set(-0.12, 0.315, 0)

  const rightLeg = leftLeg.clone()
  rightLeg.position.x = 0.12

  target.add(torso)
  target.add(head)
  target.add(leftLeg)
  target.add(rightLeg)

  const healthBar = new THREE.Group()
  const healthBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.85 }),
  )
  const healthFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x30d158 }),
  )
  healthFill.position.z = 0.01
  healthBar.position.set(0, 2.2, 0)
  healthBar.add(healthBg)
  healthBar.add(healthFill)
  target.add(healthBar)

  target.position.set(x, 0, z)
  target.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true
      obj.receiveShadow = true
    }
  })
  scene.add(target)
  targets.push({
    group: target,
    healthBar,
    healthFill,
    health: 60,
    maxHealth: 60,
    runSpeed: 7 + Math.random() * 2,
    moveDir: new THREE.Vector2(Math.random() * 2 - 1, Math.random() * 2 - 1).normalize(),
    turnIn: 0.5 + Math.random() * 1.2,
  })
}

addTarget(-5, 0.5, -15)
addTarget(6, 0.5, -12)
addTarget(3, 0.5, 10)
addTarget(-10, 0.5, 6)

const controls = new PointerLockControls(camera, document.body)
controls.pointerSpeed = 0.6
controls.minPolarAngle = THREE.MathUtils.degToRad(20)
controls.maxPolarAngle = THREE.MathUtils.degToRad(160)
let showOverlayOnUnlock = true

const overlay = document.createElement('div')
overlay.id = 'overlay'
overlay.innerHTML = '<div class="panel"><h1>FPS Starter</h1><p>Click to play</p><p>WASD move - SPACE jump - Hold left click to shoot</p></div>'
document.body.appendChild(overlay)

overlay.addEventListener('click', () => controls.lock())
controls.addEventListener('lock', () => {
  overlay.style.display = 'none'
})
controls.addEventListener('unlock', () => {
  overlay.style.display = showOverlayOnUnlock ? 'grid' : 'none'
  triggerHeld = false
  if (showOverlayOnUnlock) setUpgradeOpen(false)
  showOverlayOnUnlock = true
})

const hud = document.createElement('div')
hud.id = 'hud'
hud.innerHTML = '<div id="crosshair">+</div><div id="score">Points: 0</div><div id="weapon">Weapon: Pistol</div><div id="pickupText">Pick up the machine gun</div><div id="stationHint">Press U at upgrade station</div><div id="multiplayerStatus">Multiplayer: offline</div>'
document.body.appendChild(hud)

const upgradePanel = document.createElement('div')
upgradePanel.id = 'upgradePanel'
upgradePanel.innerHTML = '<h2>Upgrade Station</h2><div class="upgradeGrid"><button class="upgradeCard" data-weapon="pistol"><div class="gunArt pistol"></div><p>Pistol</p><span class="cost">Free</span></button><button class="upgradeCard" data-weapon="machineGun"><div class="gunArt smg"></div><p>Machine Gun</p><span class="cost">8 pts</span></button><button class="upgradeCard" data-weapon="rifle"><div class="gunArt rifle"></div><p>Rifle</p><span class="cost">12 pts</span></button><button class="upgradeCard" data-weapon="shotgun"><div class="gunArt shotgun"></div><p>Shotgun</p><span class="cost">16 pts</span></button></div><p class="upgradeTip">Click a gun to equip</p>'
document.body.appendChild(upgradePanel)

let score = 0
const scoreEl = document.getElementById('score')
const weaponEl = document.getElementById('weapon')
const pickupTextEl = document.getElementById('pickupText')
const stationHintEl = document.getElementById('stationHint')
const multiplayerStatusEl = document.getElementById('multiplayerStatus')

const fireRates = {
  pistol: 0.28,
  machineGun: 0.06,
  rifle: 0.12,
  shotgun: 0.55,
}
const weaponDamage = {
  pistol: 35,
  machineGun: 12,
  rifle: 24,
  shotgun: 50,
}
const weaponCosts = {
  pistol: 0,
  machineGun: 8,
  rifle: 12,
  shotgun: 16,
}
let currentWeapon = 'pistol'
let triggerHeld = false
let shotCooldown = 0
let upgradeOpen = false
let multiplayerSocket = null
let multiplayerConnected = false
let localPlayerId = null
let lastStateSend = 0
const otherPlayers = new Map()
let reconnectTimeout = null

const stateSendRate = 0.05
const remoteLerp = 0.2
const unlockedWeapons = {
  pistol: true,
  machineGun: false,
  rifle: false,
  shotgun: false,
}

function isNearUpgradeStation() {
  return controls.object.position.distanceTo(upgradeStationPos) < 3.2
}

function setUpgradeOpen(open) {
  upgradeOpen = open
  upgradePanel.style.display = open ? 'block' : 'none'
}

function setMultiplayerStatus(label) {
  multiplayerStatusEl.textContent = `Multiplayer: ${label}`
}

function lerpAngle(current, target, t) {
  const delta = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI
  return current + delta * t
}

function createRemotePlayer(id) {
  const group = new THREE.Group()

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.85, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0x7fa7d6 }),
  )
  torso.position.y = 1.02

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xe6bf9b }),
  )
  head.position.y = 1.78

  const weaponTag = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.08, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x3ec1ff }),
  )
  weaponTag.position.set(0, 1.28, -0.28)

  group.add(torso)
  group.add(head)
  group.add(weaponTag)
  group.userData.id = id
  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true
      obj.receiveShadow = true
    }
  })
  scene.add(group)

  return {
    group,
    weaponTag,
    targetPos: new THREE.Vector3(0, 0, 0),
    targetYaw: 0,
  }
}

function setRemoteWeapon(remote, weapon) {
  const colorByWeapon = {
    pistol: 0x3ec1ff,
    machineGun: 0xffc93e,
    rifle: 0x8eff6b,
    shotgun: 0xff7a7a,
  }
  remote.weaponTag.material.color.setHex(colorByWeapon[weapon] ?? 0x3ec1ff)
}

function applyRemotePlayerState(player) {
  if (player.id === localPlayerId) return

  let remote = otherPlayers.get(player.id)
  if (!remote) {
    remote = createRemotePlayer(player.id)
    otherPlayers.set(player.id, remote)
  }

  remote.targetPos.set(player.x, player.y - playerHeight, player.z)
  remote.targetYaw = player.yaw
  setRemoteWeapon(remote, player.weapon)
}

function removeRemotePlayer(id) {
  const remote = otherPlayers.get(id)
  if (!remote) return
  scene.remove(remote.group)
  otherPlayers.delete(id)
}

function connectMultiplayer() {
  const params = new URLSearchParams(window.location.search)
  const customWs = params.get('ws')
  const envWs = import.meta.env.VITE_MULTIPLAYER_WS_URL

  let wsUrl = customWs || envWs
  if (!wsUrl) {
    const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname)
    if (!isLocal) {
      setMultiplayerStatus('set VITE_MULTIPLAYER_WS_URL')
      return
    }
    wsUrl = `ws://${window.location.hostname}:2567`
  }

  try {
    multiplayerSocket = new WebSocket(wsUrl)
  } catch {
    setMultiplayerStatus('offline')
    return
  }

  setMultiplayerStatus('connecting')

  multiplayerSocket.addEventListener('open', () => {
    multiplayerConnected = true
    setMultiplayerStatus('online')
  })

  multiplayerSocket.addEventListener('message', (event) => {
    let message
    try {
      message = JSON.parse(event.data)
    } catch {
      return
    }

    if (message.type === 'welcome') {
      localPlayerId = message.id
      for (const player of message.players) applyRemotePlayerState(player)
      return
    }

    if (message.type === 'player_joined') {
      applyRemotePlayerState(message.player)
      return
    }

    if (message.type === 'player_left') {
      removeRemotePlayer(message.id)
      return
    }

    if (message.type === 'state') {
      for (const player of message.players) applyRemotePlayerState(player)
    }
  })

  multiplayerSocket.addEventListener('close', () => {
    multiplayerConnected = false
    localPlayerId = null
    setMultiplayerStatus('offline')
    for (const [id] of otherPlayers) removeRemotePlayer(id)

    if (reconnectTimeout) clearTimeout(reconnectTimeout)
    reconnectTimeout = setTimeout(() => {
      connectMultiplayer()
    }, 2000)
  })
}

function updatePointsUI() {
  scoreEl.textContent = `Points: ${score}`
}

function updateUpgradeCards() {
  const cards = upgradePanel.querySelectorAll('[data-weapon]')
  for (const card of cards) {
    const weapon = card.dataset.weapon
    const unlocked = unlockedWeapons[weapon]
    card.classList.toggle('locked', !unlocked)
  }
}

upgradePanel.addEventListener('click', (e) => {
  const targetEl = e.target
  if (!(targetEl instanceof Element)) return
  const card = targetEl.closest('[data-weapon]')
  if (!card) return

  const weapon = card.dataset.weapon
  if (!unlockedWeapons[weapon]) {
    const cost = weaponCosts[weapon] ?? 0
    if (score < cost) {
      pickupTextEl.textContent = `Need ${cost} points for ${weapon}`
      return
    }
    score -= cost
    unlockedWeapons[weapon] = true
    updatePointsUI()
    updateUpgradeCards()
  }

  setWeapon(weapon)
  setUpgradeOpen(false)
  controls.lock()
})

const weaponViewModel = new THREE.Group()
weaponViewModel.position.set(0.4, -0.28, -0.72)
camera.add(weaponViewModel)

const pistolView = new THREE.Group()
const pistolBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.2, 0.12, 0.5),
  new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.5, roughness: 0.45 }),
)
const pistolGrip = new THREE.Mesh(
  new THREE.BoxGeometry(0.1, 0.18, 0.14),
  new THREE.MeshStandardMaterial({ color: 0x5d3f2e }),
)
pistolBody.position.set(0, 0.02, 0)
pistolGrip.position.set(-0.02, -0.11, 0.08)
pistolView.add(pistolBody)
pistolView.add(pistolGrip)

const machineGunView = new THREE.Group()
const mgBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.26, 0.14, 0.9),
  new THREE.MeshBasicMaterial({ color: 0x2f2f2f }),
)
const mgBarrel = new THREE.Mesh(
  new THREE.CylinderGeometry(0.05, 0.05, 0.72, 12),
  new THREE.MeshBasicMaterial({ color: 0x151515 }),
)
const mgGrip = new THREE.Mesh(
  new THREE.BoxGeometry(0.12, 0.24, 0.16),
  new THREE.MeshBasicMaterial({ color: 0x4b3a2b }),
)
mgBody.position.set(0, 0.02, 0)
mgBarrel.rotation.x = Math.PI * 0.5
mgBarrel.position.set(0, 0.03, -0.56)
mgGrip.position.set(0, -0.14, 0.22)
machineGunView.add(mgBody)
machineGunView.add(mgBarrel)
machineGunView.add(mgGrip)

weaponViewModel.add(pistolView)
weaponViewModel.add(machineGunView)

const keys = {}
window.addEventListener('keydown', (e) => {
  keys[e.code] = true

  if (e.code === 'KeyU' && !e.repeat && isNearUpgradeStation()) {
    if (!upgradeOpen) {
      setUpgradeOpen(true)
      triggerHeld = false
      for (const key in keys) keys[key] = false
      if (controls.isLocked) {
        showOverlayOnUnlock = false
        controls.unlock()
      }
    } else {
      setUpgradeOpen(false)
      controls.lock()
    }
  }
})
window.addEventListener('keyup', (e) => {
  keys[e.code] = false
})
window.addEventListener('blur', () => {
  for (const key in keys) keys[key] = false
})

const moveInput = new THREE.Vector2()
let verticalVelocity = 0
let canJump = false
const playerHeight = 1.7
const playerRadius = 0.4

controls.object.position.set(0, playerHeight, 8)

const bulletGeometry = new THREE.SphereGeometry(0.06, 8, 8)
const bulletMaterial = new THREE.MeshStandardMaterial({
  color: 0xffe08a,
  emissive: 0xff9f1a,
  emissiveIntensity: 0.6,
})
const bullets = []

const forwardDir = new THREE.Vector3()
const networkLookDir = new THREE.Vector3()
const bulletVelocity = new THREE.Vector3()
const bulletStart = new THREE.Vector3()
const targetHitCenter = new THREE.Vector3()
const bulletPath = new THREE.Line3()
const closestHitPoint = new THREE.Vector3()

const machineGunPickup = new THREE.Group()
const gunBody = new THREE.Mesh(
  new THREE.BoxGeometry(1.1, 0.22, 0.24),
  new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.5, roughness: 0.4 }),
)
const gunBarrel = new THREE.Mesh(
  new THREE.CylinderGeometry(0.06, 0.06, 1.1, 12),
  new THREE.MeshStandardMaterial({ color: 0x1f1f1f, metalness: 0.6, roughness: 0.35 }),
)
const gunGrip = new THREE.Mesh(
  new THREE.BoxGeometry(0.18, 0.34, 0.16),
  new THREE.MeshStandardMaterial({ color: 0x5c3d2e }),
)
gunBarrel.rotation.z = Math.PI * 0.5
gunBarrel.position.set(0.5, 0, 0)
gunGrip.position.set(-0.25, -0.24, 0)
machineGunPickup.add(gunBody)
machineGunPickup.add(gunBarrel)
machineGunPickup.add(gunGrip)
machineGunPickup.position.set(0, 0.75, -2)
machineGunPickup.traverse((obj) => {
  if (obj.isMesh) {
    obj.castShadow = true
    obj.receiveShadow = true
  }
})
scene.add(machineGunPickup)

let machineGunPickedUp = false

function setWeapon(weapon) {
  currentWeapon = weapon
  const weaponLabel = {
    pistol: 'Pistol',
    machineGun: 'Machine Gun',
    rifle: 'Rifle',
    shotgun: 'Shotgun',
  }
  weaponEl.textContent = `Weapon: ${weaponLabel[weapon] ?? 'Pistol'}`
  pistolView.visible = false
  machineGunView.visible = weapon !== 'pistol'
  weaponViewModel.visible = machineGunView.visible

  const cards = upgradePanel.querySelectorAll('[data-weapon]')
  for (const card of cards) {
    card.classList.toggle('selected', card.dataset.weapon === weapon)
  }
}

setWeapon('pistol')
updateUpgradeCards()

function spawnBullet() {
  if (!controls.isLocked) return

  camera.getWorldDirection(forwardDir)
  const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial)
  bullet.position.copy(camera.position).addScaledVector(forwardDir, 0.8)
  scene.add(bullet)

  bulletVelocity.copy(forwardDir).multiplyScalar(42)
  bullets.push({
    mesh: bullet,
    velocity: bulletVelocity.clone(),
    life: 1.4,
    damage: weaponDamage[currentWeapon],
  })
}

function removeTarget(target) {
  scene.remove(target.group)
  const i = targets.indexOf(target)
  if (i !== -1) targets.splice(i, 1)
  score += 4
  updatePointsUI()
}

function applyDamage(target, damage) {
  target.health = Math.max(0, target.health - damage)
  const ratio = target.health / target.maxHealth
  target.healthFill.scale.x = Math.max(0.02, ratio)
  target.healthFill.material.color.setRGB(1 - ratio * 0.6, 0.25 + ratio * 0.6, 0.2)
  if (target.health <= 0) removeTarget(target)
}

function bulletHitsObstacle(pos) {
  for (const b of boxes) {
    const half = b.userData.halfSize
    if (
      pos.x >= b.position.x - half.x &&
      pos.x <= b.position.x + half.x &&
      pos.y >= b.position.y - half.y &&
      pos.y <= b.position.y + half.y &&
      pos.z >= b.position.z - half.z &&
      pos.z <= b.position.z + half.z
    ) {
      return true
    }
  }
  return false
}

function updateBullets(dt) {
  for (let i = bullets.length - 1; i >= 0; i -= 1) {
    const bullet = bullets[i]
    bulletStart.copy(bullet.mesh.position)
    bullet.mesh.position.addScaledVector(bullet.velocity, dt)
    bullet.life -= dt

    let hitTarget = null
    bulletPath.set(bulletStart, bullet.mesh.position)
    for (const target of targets) {
      targetHitCenter.copy(target.group.position)
      targetHitCenter.y += 1.1
      bulletPath.closestPointToPoint(targetHitCenter, true, closestHitPoint)
      if (closestHitPoint.distanceToSquared(targetHitCenter) < 0.75 * 0.75) {
        hitTarget = target
        break
      }
    }

    const outOfBounds =
      Math.abs(bullet.mesh.position.x) > 25 ||
      bullet.mesh.position.y < 0.05 ||
      bullet.mesh.position.y > 12 ||
      Math.abs(bullet.mesh.position.z) > 25

    if (hitTarget) applyDamage(hitTarget, bullet.damage)

    if (hitTarget || bullet.life <= 0 || outOfBounds || bulletHitsObstacle(bullet.mesh.position)) {
      scene.remove(bullet.mesh)
      bullets.splice(i, 1)
    }
  }
}

window.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return
  triggerHeld = true
  if (shotCooldown <= 0) {
    spawnBullet()
    shotCooldown = fireRates[currentWeapon]
  }
})

window.addEventListener('mouseup', (e) => {
  if (e.button === 0) triggerHeld = false
})

function collidesAt(pos) {
  for (const b of boxes) {
    const half = b.userData.halfSize
    const minX = b.position.x - half.x - playerRadius
    const maxX = b.position.x + half.x + playerRadius
    const minY = b.position.y - half.y
    const maxY = b.position.y + half.y + 2.0
    const minZ = b.position.z - half.z - playerRadius
    const maxZ = b.position.z + half.z + playerRadius

    if (
      pos.x >= minX &&
      pos.x <= maxX &&
      pos.y >= minY &&
      pos.y <= maxY &&
      pos.z >= minZ &&
      pos.z <= maxZ
    ) {
      return true
    }
  }
  return false
}

function collidesXZ(pos, radius) {
  for (const b of boxes) {
    const half = b.userData.halfSize
    if (
      pos.x >= b.position.x - half.x - radius &&
      pos.x <= b.position.x + half.x + radius &&
      pos.z >= b.position.z - half.z - radius &&
      pos.z <= b.position.z + half.z + radius
    ) {
      return true
    }
  }
  return false
}

const fleeDirection = new THREE.Vector3()
const centerBias = new THREE.Vector2()
const fleeDir2 = new THREE.Vector2()
function updateTargets(dt) {
  const playerPos = controls.object.position

  for (const target of targets) {
    const tPos = target.group.position
    target.turnIn -= dt
    if (target.turnIn <= 0) {
      target.moveDir.set(Math.random() * 2 - 1, Math.random() * 2 - 1)
      if (target.moveDir.lengthSq() < 0.01) target.moveDir.set(1, 0)
      target.moveDir.normalize()
      target.turnIn = 0.45 + Math.random() * 1.1
    }

    centerBias.set(-tPos.x, -tPos.z)
    if (Math.abs(tPos.x) > 15 || Math.abs(tPos.z) > 15) {
      centerBias.normalize()
      target.moveDir.lerp(centerBias, 0.08).normalize()
    }

    fleeDirection.set(tPos.x - playerPos.x, 0, tPos.z - playerPos.z)
    const playerDistance = fleeDirection.length()
    if (playerDistance < 8 && playerDistance > 0.001) {
      fleeDirection.multiplyScalar(1 / playerDistance)
      fleeDir2.set(fleeDirection.x, fleeDirection.z)
      target.moveDir.lerp(fleeDir2, 0.2).normalize()
    }

    const moveStep = target.runSpeed * dt
    const oldX = tPos.x
    const oldZ = tPos.z

    tPos.x += target.moveDir.x * moveStep
    if (collidesXZ(tPos, 0.45)) {
      tPos.x = oldX
      target.moveDir.x *= -1
    }

    tPos.z += target.moveDir.y * moveStep
    if (collidesXZ(tPos, 0.45)) {
      tPos.z = oldZ
      target.moveDir.y *= -1
    }

    tPos.x = THREE.MathUtils.clamp(tPos.x, -18.3, 18.3)
    tPos.z = THREE.MathUtils.clamp(tPos.z, -18.3, 18.3)
    target.group.rotation.y = Math.atan2(target.moveDir.x, target.moveDir.y)
  }
}

const clock = new THREE.Clock()

function animate() {
  requestAnimationFrame(animate)
  const dt = Math.min(clock.getDelta(), 0.05)

  if (controls.isLocked) {
    shotCooldown = Math.max(0, shotCooldown - dt)
    if (triggerHeld && shotCooldown <= 0) {
      spawnBullet()
      shotCooldown = fireRates[currentWeapon]
    }

    updateBullets(dt)

    verticalVelocity -= 25 * dt

    moveInput.set(
      (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0),
      (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0),
    )
    if (moveInput.lengthSq() > 1) moveInput.normalize()

    const speed = 6

    if (keys.Space && canJump) {
      verticalVelocity = 9
      canJump = false
    }

    const oldPos = controls.object.position.clone()

    if (moveInput.x !== 0) {
      controls.moveRight(moveInput.x * speed * dt)
      if (collidesAt(controls.object.position)) {
        controls.object.position.x = oldPos.x
      }
    }

    if (moveInput.y !== 0) {
      controls.moveForward(moveInput.y * speed * dt)
      if (collidesAt(controls.object.position)) {
        controls.object.position.z = oldPos.z
      }
    }

    controls.object.position.y += verticalVelocity * dt

    if (controls.object.position.y < playerHeight) {
      verticalVelocity = 0
      controls.object.position.y = playerHeight
      canJump = true
    }

    controls.object.position.x = THREE.MathUtils.clamp(
      controls.object.position.x,
      -19,
      19,
    )
    controls.object.position.z = THREE.MathUtils.clamp(
      controls.object.position.z,
      -19,
      19,
    )

    if (collidesAt(controls.object.position)) {
      controls.object.position.copy(oldPos)
    }

    if (!machineGunPickedUp) {
      machineGunPickup.rotation.y += 1.8 * dt
      machineGunPickup.position.y = 0.75 + Math.sin(clock.elapsedTime * 3.2) * 0.08
      if (controls.object.position.distanceTo(machineGunPickup.position) < 1.5) {
        machineGunPickedUp = true
        scene.remove(machineGunPickup)
        score += 6
        updatePointsUI()
        pickupTextEl.textContent = 'Found credits: +6 points'
      }
    }

    const nearUpgradeStation = isNearUpgradeStation()
    stationHintEl.style.display = nearUpgradeStation ? 'block' : 'none'
    if (!nearUpgradeStation && upgradeOpen) {
      setUpgradeOpen(false)
    }

  }

  updateTargets(dt)

  const bobStrength = controls.isLocked && moveInput.lengthSq() > 0 ? 1 : 0
  weaponViewModel.position.x = 0.4 + Math.sin(clock.elapsedTime * 8) * 0.012 * bobStrength
  weaponViewModel.position.y = -0.28 + Math.abs(Math.cos(clock.elapsedTime * 16)) * 0.01 * bobStrength

  for (const target of targets) {
    target.healthBar.lookAt(camera.position)
  }

  for (const remote of otherPlayers.values()) {
    remote.group.position.lerp(remote.targetPos, remoteLerp)
    remote.group.rotation.y = lerpAngle(remote.group.rotation.y, remote.targetYaw, remoteLerp)
  }

  if (multiplayerConnected && localPlayerId && multiplayerSocket?.readyState === WebSocket.OPEN) {
    lastStateSend += dt
    if (lastStateSend >= stateSendRate) {
      lastStateSend = 0
      camera.getWorldDirection(networkLookDir)
      multiplayerSocket.send(
        JSON.stringify({
          type: 'state',
          x: controls.object.position.x,
          y: controls.object.position.y,
          z: controls.object.position.z,
          yaw: Math.atan2(networkLookDir.x, networkLookDir.z),
          weapon: currentWeapon,
        }),
      )
    }
  }

  if (!controls.isLocked) {
    updateBullets(dt)
    stationHintEl.style.display = 'none'
  }

  renderer.render(scene, camera)
}

connectMultiplayer()
animate()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})
