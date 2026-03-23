import * as THREE from 'three'
import type { WeatherConfig } from '@/vite-env.d'

export class LightingSystem {
  private scene: THREE.Scene
  private ambientLight: THREE.AmbientLight
  private directionalLight: THREE.DirectionalLight
  private indoorLights: THREE.PointLight[] = []
  private lightFlickerTime: number = 0
  private flickerEnabled: boolean = false

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 1)
    this.directionalLight.castShadow = true
    this.directionalLight.shadow.mapSize.width = 2048
    this.directionalLight.shadow.mapSize.height = 2048
    this.directionalLight.shadow.camera.near = 0.5
    this.directionalLight.shadow.camera.far = 500
    this.directionalLight.shadow.camera.left = -100
    this.directionalLight.shadow.camera.right = 100
    this.directionalLight.shadow.camera.top = 100
    this.directionalLight.shadow.camera.bottom = -100
    
    this.scene.add(this.ambientLight)
    this.scene.add(this.directionalLight)
    
    this.createIndoorLights()
  }

  private createIndoorLights(): void {
    const lightPositions = [
      new THREE.Vector3(-5, 8, 0),
      new THREE.Vector3(5, 8, 0),
      new THREE.Vector3(0, 8, -5)
    ]

    lightPositions.forEach((pos) => {
      const pointLight = new THREE.PointLight(0xffaa44, 0, 20)
      pointLight.position.copy(pos)
      pointLight.castShadow = true
      this.indoorLights.push(pointLight)
      this.scene.add(pointLight)
    })
  }

  update(config: WeatherConfig, deltaTime: number): void {
    const targetAmbientColor = new THREE.Color(config.ambientColor)
    const targetDirectionalColor = new THREE.Color(config.directionalColor)
    const targetIndoorColor = new THREE.Color(config.indoorLightColor)

    this.ambientLight.color.lerp(targetAmbientColor, 0.02)
    this.ambientLight.intensity = THREE.MathUtils.lerp(
      this.ambientLight.intensity,
      config.ambientIntensity,
      0.02
    )

    this.directionalLight.color.lerp(targetDirectionalColor, 0.02)
    this.directionalLight.intensity = THREE.MathUtils.lerp(
      this.directionalLight.intensity,
      config.directionalIntensity,
      0.02
    )
    this.directionalLight.position.set(
      config.directionalPosition[0],
      config.directionalPosition[1],
      config.directionalPosition[2]
    )

    this.flickerEnabled = config.indoorLightIntensity > 0.3
    this.indoorLights.forEach((light, index) => {
      light.color.lerp(targetIndoorColor, 0.02)
      
      let targetIntensity = config.indoorLightIntensity
      if (this.flickerEnabled) {
        this.lightFlickerTime += deltaTime
        const flickerOffset = index * 0.5
        const flicker = Math.sin(this.lightFlickerTime * 3.14 + flickerOffset) * 0.05
        const randomFlicker = (Math.random() - 0.5) * 0.03
        targetIntensity += flicker + randomFlicker
      }
      
      light.intensity = THREE.MathUtils.lerp(
        light.intensity,
        targetIntensity,
        0.05
      )
    })
  }

  getAmbientLight(): THREE.AmbientLight {
    return this.ambientLight
  }

  getDirectionalLight(): THREE.DirectionalLight {
    return this.directionalLight
  }

  getIndoorLights(): THREE.PointLight[] {
    return this.indoorLights
  }

  dispose(): void {
    this.scene.remove(this.ambientLight)
    this.scene.remove(this.directionalLight)
    this.indoorLights.forEach(light => this.scene.remove(light))
  }
}
