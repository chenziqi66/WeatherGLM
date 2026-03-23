import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { WeatherType, WeatherConfig } from '@/vite-env.d'
import { LightingSystem } from '../lighting/LightingSystem'
import { ParticleSystem } from '../effects/ParticleSystem'
import { RainTextureSystem } from '../effects/RainTextureSystem'
import { WeatherTransition } from '../transitions/WeatherTransition'

export class SceneController {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private controls: OrbitControls
  private lightingSystem: LightingSystem
  private particleSystem: ParticleSystem
  private rainTextureSystem: RainTextureSystem
  private weatherTransition: WeatherTransition
  private clock: THREE.Clock
  private animationId: number = 0
  private currentWeather: WeatherType = 'sunny'
  private targetWeather: WeatherType = 'sunny'
  private room: THREE.Group | null = null
  private windowMaterial: THREE.MeshPhysicalMaterial | null = null
  private groundMaterial: THREE.MeshStandardMaterial | null = null

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene()
    this.scene.fog = new THREE.FogExp2(0x87ceeb, 0.0001)
    
    this.camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    )
    this.camera.position.set(0, 5, 15)

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    })
    this.renderer.setSize(container.clientWidth, container.clientHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1
    container.appendChild(this.renderer.domElement)

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    this.controls.maxPolarAngle = Math.PI / 2
    this.controls.minDistance = 5
    this.controls.maxDistance = 50

    this.lightingSystem = new LightingSystem(this.scene)
    this.particleSystem = new ParticleSystem(this.scene)
    this.rainTextureSystem = new RainTextureSystem()
    this.weatherTransition = new WeatherTransition()
    this.clock = new THREE.Clock()

    this.createRoom()
    this.setupResizeHandler(container)
  }

  private createRoom(): void {
    this.room = new THREE.Group()

    const floorGeometry = new THREE.PlaneGeometry(30, 30)
    this.groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b7355,
      roughness: 0.8,
      metalness: 0.1
    })
    const floor = new THREE.Mesh(floorGeometry, this.groundMaterial)
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    this.room.add(floor)

    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0xf5f5dc,
      roughness: 0.9,
      metalness: 0
    })

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 15),
      wallMaterial
    )
    backWall.position.set(0, 7.5, -15)
    backWall.receiveShadow = true
    this.room.add(backWall)

    const leftWall = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 15),
      wallMaterial
    )
    leftWall.position.set(-15, 7.5, 0)
    leftWall.rotation.y = Math.PI / 2
    leftWall.receiveShadow = true
    this.room.add(leftWall)

    const rightWall = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 15),
      wallMaterial
    )
    rightWall.position.set(15, 7.5, 0)
    rightWall.rotation.y = -Math.PI / 2
    rightWall.receiveShadow = true
    this.room.add(rightWall)

    this.createWindow()
    this.createFurniture()

    this.scene.add(this.room)
  }

  private createWindow(): void {
    const windowFrame = new THREE.Group()
    
    const frameMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a3728,
      roughness: 0.7
    })

    const frameThickness = 0.3
    const windowWidth = 6
    const windowHeight = 5

    const topFrame = new THREE.Mesh(
      new THREE.BoxGeometry(windowWidth + frameThickness * 2, frameThickness, 0.3),
      frameMaterial
    )
    topFrame.position.set(0, windowHeight / 2 + frameThickness / 2, 0)
    topFrame.castShadow = true
    windowFrame.add(topFrame)

    const bottomFrame = new THREE.Mesh(
      new THREE.BoxGeometry(windowWidth + frameThickness * 2, frameThickness, 0.3),
      frameMaterial
    )
    bottomFrame.position.set(0, -windowHeight / 2 - frameThickness / 2, 0)
    bottomFrame.castShadow = true
    windowFrame.add(bottomFrame)

    const leftFrame = new THREE.Mesh(
      new THREE.BoxGeometry(frameThickness, windowHeight, 0.3),
      frameMaterial
    )
    leftFrame.position.set(-windowWidth / 2 - frameThickness / 2, 0, 0)
    leftFrame.castShadow = true
    windowFrame.add(leftFrame)

    const rightFrame = new THREE.Mesh(
      new THREE.BoxGeometry(frameThickness, windowHeight, 0.3),
      frameMaterial
    )
    rightFrame.position.set(windowWidth / 2 + frameThickness / 2, 0, 0)
    rightFrame.castShadow = true
    windowFrame.add(rightFrame)

    this.windowMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x88ccff,
      transparent: true,
      opacity: 0.3,
      roughness: 0.1,
      metalness: 0,
      transmission: 0.9,
      thickness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.1
    })

    const windowGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(windowWidth, windowHeight),
      this.windowMaterial
    )
    windowGlass.position.z = 0.01
    windowFrame.add(windowGlass)

    const dividerV = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, windowHeight, 0.2),
      frameMaterial
    )
    windowFrame.add(dividerV)

    const dividerH = new THREE.Mesh(
      new THREE.BoxGeometry(windowWidth, 0.1, 0.2),
      frameMaterial
    )
    windowFrame.add(dividerH)

    windowFrame.position.set(0, 5, -14.9)
    this.room?.add(windowFrame)
  }

  private createFurniture(): void {
    const tableTop = new THREE.Mesh(
      new THREE.BoxGeometry(4, 0.2, 2),
      new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.6 })
    )
    tableTop.position.set(-5, 2, 5)
    tableTop.castShadow = true
    tableTop.receiveShadow = true
    this.room?.add(tableTop)

    const legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 2)
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x4a3728 })
    const legPositions = [
      [-6.8, 1, 4],
      [-3.2, 1, 4],
      [-6.8, 1, 6],
      [-3.2, 1, 6]
    ]
    legPositions.forEach(pos => {
      const leg = new THREE.Mesh(legGeometry, legMaterial)
      leg.position.set(pos[0], pos[1], pos[2])
      leg.castShadow = true
      this.room?.add(leg)
    })

    const lampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.4, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 })
    )
    lampBase.position.set(-5, 2.15, 5)
    this.room?.add(lampBase)

    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.4, 0.5, 32, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xffeecc,
        emissive: 0xffaa44,
        emissiveIntensity: 0.3,
        side: THREE.DoubleSide
      })
    )
    lampShade.position.set(-5, 2.5, 5)
    this.room?.add(lampShade)

    const sofa = new THREE.Group()
    const sofaMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a6741,
      roughness: 0.8
    })
    
    const sofaBase = new THREE.Mesh(
      new THREE.BoxGeometry(5, 1, 2),
      sofaMaterial
    )
    sofaBase.position.y = 0.5
    sofaBase.castShadow = true
    sofa.add(sofaBase)

    const sofaBack = new THREE.Mesh(
      new THREE.BoxGeometry(5, 1.5, 0.5),
      sofaMaterial
    )
    sofaBack.position.set(0, 1.25, -0.75)
    sofaBack.castShadow = true
    sofa.add(sofaBack)

    const sofaArmL = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 1, 2),
      sofaMaterial
    )
    sofaArmL.position.set(-2.25, 1, 0)
    sofaArmL.castShadow = true
    sofa.add(sofaArmL)

    const sofaArmR = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 1, 2),
      sofaMaterial
    )
    sofaArmR.position.set(2.25, 1, 0)
    sofaArmR.castShadow = true
    sofa.add(sofaArmR)

    sofa.position.set(5, 0, 8)
    this.room?.add(sofa)
  }

  private setupResizeHandler(container: HTMLElement): void {
    window.addEventListener('resize', () => {
      this.camera.aspect = container.clientWidth / container.clientHeight
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(container.clientWidth, container.clientHeight)
    })
  }

  setWeather(weather: WeatherType, transitionDuration: number = 2000): void {
    if (weather === this.currentWeather && !this.weatherTransition.isTransitioning()) return

    this.targetWeather = weather

    const weatherConfigs: Record<WeatherType, WeatherConfig> = {
      sunny: {
        type: 'sunny',
        ambientIntensity: 0.8,
        ambientColor: '#ffffff',
        directionalIntensity: 1.2,
        directionalColor: '#fff5e6',
        directionalPosition: [50, 100, 50],
        fogDensity: 0.0001,
        fogColor: '#87ceeb',
        indoorLightIntensity: 0,
        indoorLightColor: '#ffcc77',
        particleCount: 0,
        particleSpeed: 0
      },
      rainy: {
        type: 'rainy',
        ambientIntensity: 0.3,
        ambientColor: '#4a5568',
        directionalIntensity: 0.2,
        directionalColor: '#718096',
        directionalPosition: [30, 80, 30],
        fogDensity: 0.002,
        fogColor: '#2d3748',
        indoorLightIntensity: 0.8,
        indoorLightColor: '#ffaa44',
        particleCount: 3000,
        particleSpeed: 15
      },
      snowy: {
        type: 'snowy',
        ambientIntensity: 0.5,
        ambientColor: '#e2e8f0',
        directionalIntensity: 0.4,
        directionalColor: '#f0f4f8',
        directionalPosition: [40, 90, 40],
        fogDensity: 0.001,
        fogColor: '#cbd5e0',
        indoorLightIntensity: 0.6,
        indoorLightColor: '#ffe4b5',
        particleCount: 2000,
        particleSpeed: 3
      },
      dusk: {
        type: 'dusk',
        ambientIntensity: 0.4,
        ambientColor: '#ff7e5f',
        directionalIntensity: 0.8,
        directionalColor: '#ff6b35',
        directionalPosition: [100, 20, 50],
        fogDensity: 0.0008,
        fogColor: '#feb47b',
        indoorLightIntensity: 0.5,
        indoorLightColor: '#ffd700',
        particleCount: 0,
        particleSpeed: 0
      }
    }

    this.weatherTransition.startTransition(
      weatherConfigs[this.currentWeather],
      weatherConfigs[weather],
      transitionDuration
    )
  }

  private updateWeather(deltaTime: number): void {
    const transitionState = this.weatherTransition.update(deltaTime)
    
    if (transitionState) {
      const interpolatedConfig = this.weatherTransition.interpolateConfig(
        transitionState.from,
        transitionState.to,
        transitionState.progress
      )
      this.applyWeatherConfig(interpolatedConfig, deltaTime)

      if (transitionState.progress >= 1) {
        this.currentWeather = this.targetWeather
        this.particleSystem.setWeather(this.currentWeather)
        this.rainTextureSystem.setWeather(this.currentWeather)
      }
    }
  }

  private applyWeatherConfig(config: WeatherConfig, deltaTime: number): void {
    this.lightingSystem.update(config, deltaTime)

    if (this.scene.fog instanceof THREE.FogExp2) {
      const fogColor = new THREE.Color(config.fogColor)
      this.scene.fog.color.lerp(fogColor, 0.02)
      this.scene.fog.density = THREE.MathUtils.lerp(
        this.scene.fog.density,
        config.fogDensity,
        0.02
      )
    }

    if (this.groundMaterial) {
      const wetness = config.type === 'rainy' ? 0.3 : 0
      this.groundMaterial.roughness = THREE.MathUtils.lerp(
        this.groundMaterial.roughness,
        0.8 - wetness,
        0.02
      )
    }

    if (this.windowMaterial) {
      const rainOpacity = config.type === 'rainy' ? 0.5 : 0.3
      this.windowMaterial.opacity = THREE.MathUtils.lerp(
        this.windowMaterial.opacity,
        rainOpacity,
        0.02
      )
    }
  }

  private animate = (): void => {
    this.animationId = requestAnimationFrame(this.animate)

    const deltaTime = this.clock.getDelta()

    this.updateWeather(deltaTime)
    this.particleSystem.update(deltaTime)
    this.rainTextureSystem.update(deltaTime)
    this.controls.update()

    this.renderer.render(this.scene, this.camera)
  }

  start(): void {
    this.clock.start()
    this.animate()
  }

  stop(): void {
    cancelAnimationFrame(this.animationId)
  }

  getScene(): THREE.Scene {
    return this.scene
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer
  }

  getCurrentWeather(): WeatherType {
    return this.currentWeather
  }

  dispose(): void {
    this.stop()
    this.lightingSystem.dispose()
    this.particleSystem.dispose()
    this.rainTextureSystem.dispose()
    this.weatherTransition.dispose()
    this.controls.dispose()
    this.renderer.dispose()
  }
}
