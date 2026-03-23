import * as THREE from 'three'
import type { WeatherType } from '@/vite-env.d'

export class ParticleSystem {
  private scene: THREE.Scene
  private rainParticles: THREE.Points | null = null
  private snowParticles: THREE.Points | null = null
  private rainGeometry: THREE.BufferGeometry | null = null
  private snowGeometry: THREE.BufferGeometry | null = null
  private rainVelocities: Float32Array = new Float32Array(0)
  private snowVelocities: Float32Array = new Float32Array(0)
  private currentWeather: WeatherType = 'sunny'
  private windStrength: number = 0
  private windDirection: THREE.Vector3 = new THREE.Vector3(0.26, 0, 0)

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.createRainParticles()
    this.createSnowParticles()
  }

  private createRainParticles(): void {
    const count = 3000
    this.rainGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(count * 3)
    this.rainVelocities = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3] = (Math.random() - 0.5) * 100
      positions[i3 + 1] = Math.random() * 50
      positions[i3 + 2] = (Math.random() - 0.5) * 100

      this.rainVelocities[i3] = 0
      this.rainVelocities[i3 + 1] = -15 - Math.random() * 5
      this.rainVelocities[i3 + 2] = 0
    }

    this.rainGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const rainMaterial = new THREE.PointsMaterial({
      color: 0xaaaaee,
      size: 0.15,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })

    this.rainParticles = new THREE.Points(this.rainGeometry, rainMaterial)
    this.rainParticles.visible = false
    this.scene.add(this.rainParticles)
  }

  private createSnowParticles(): void {
    const count = 2000
    this.snowGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(count * 3)
    this.snowVelocities = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3] = (Math.random() - 0.5) * 100
      positions[i3 + 1] = Math.random() * 50
      positions[i3 + 2] = (Math.random() - 0.5) * 100

      this.snowVelocities[i3] = (Math.random() - 0.5) * 0.5
      this.snowVelocities[i3 + 1] = -1 - Math.random() * 2
      this.snowVelocities[i3 + 2] = (Math.random() - 0.5) * 0.5
    }

    this.snowGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const snowMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.3,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })

    this.snowParticles = new THREE.Points(this.snowGeometry, snowMaterial)
    this.snowParticles.visible = false
    this.scene.add(this.snowParticles)
  }

  setWeather(weather: WeatherType): void {
    this.currentWeather = weather
    
    if (this.rainParticles) {
      this.rainParticles.visible = weather === 'rainy'
    }
    if (this.snowParticles) {
      this.snowParticles.visible = weather === 'snowy'
    }
  }

  update(deltaTime: number): void {
    if (this.currentWeather === 'rainy' && this.rainParticles && this.rainGeometry) {
      this.updateRain(deltaTime)
    } else if (this.currentWeather === 'snowy' && this.snowParticles && this.snowGeometry) {
      this.updateSnow(deltaTime)
    }
  }

  private updateRain(deltaTime: number): void {
    if (!this.rainGeometry) return
    
    const positions = this.rainGeometry.attributes.position.array as Float32Array
    const count = positions.length / 3

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      
      positions[i3] += this.windDirection.x * this.windStrength * deltaTime
      positions[i3 + 1] += this.rainVelocities[i3 + 1] * deltaTime
      positions[i3 + 2] += this.windDirection.z * this.windStrength * deltaTime

      if (positions[i3 + 1] < 0) {
        positions[i3] = (Math.random() - 0.5) * 100
        positions[i3 + 1] = 50
        positions[i3 + 2] = (Math.random() - 0.5) * 100
      }
    }

    this.rainGeometry.attributes.position.needsUpdate = true
  }

  private updateSnow(deltaTime: number): void {
    if (!this.snowGeometry) return
    
    const positions = this.snowGeometry.attributes.position.array as Float32Array
    const count = positions.length / 3
    const time = Date.now() * 0.001

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      
      const swayX = Math.sin(time + i * 0.1) * 0.3
      const swayZ = Math.cos(time + i * 0.1) * 0.3
      
      positions[i3] += (this.snowVelocities[i3] + swayX) * deltaTime
      positions[i3 + 1] += this.snowVelocities[i3 + 1] * deltaTime
      positions[i3 + 2] += (this.snowVelocities[i3 + 2] + swayZ) * deltaTime

      if (positions[i3 + 1] < 0) {
        positions[i3] = (Math.random() - 0.5) * 100
        positions[i3 + 1] = 50
        positions[i3 + 2] = (Math.random() - 0.5) * 100
      }
    }

    this.snowGeometry.attributes.position.needsUpdate = true
  }

  setWindStrength(strength: number): void {
    this.windStrength = strength
  }

  dispose(): void {
    if (this.rainParticles) {
      this.scene.remove(this.rainParticles)
      this.rainGeometry?.dispose()
      ;(this.rainParticles.material as THREE.Material).dispose()
    }
    if (this.snowParticles) {
      this.scene.remove(this.snowParticles)
      this.snowGeometry?.dispose()
      ;(this.snowParticles.material as THREE.Material).dispose()
    }
  }
}
