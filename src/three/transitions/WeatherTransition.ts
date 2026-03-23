import * as THREE from 'three'
import type { WeatherConfig } from '@/vite-env.d'

export interface TransitionState {
  from: WeatherConfig
  to: WeatherConfig
  progress: number
  duration: number
}

export class WeatherTransition {
  private transitionState: TransitionState | null = null
  private elapsed: number = 0
  private easing: (t: number) => number

  constructor() {
    this.easing = this.easeInOutCubic
  }

  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  startTransition(
    from: WeatherConfig,
    to: WeatherConfig,
    duration: number = 2000
  ): void {
    this.transitionState = {
      from: { ...from },
      to: { ...to },
      progress: 0,
      duration
    }
    this.elapsed = 0
  }

  update(deltaTime: number): TransitionState | null {
    if (!this.transitionState) return null

    this.elapsed += deltaTime * 1000
    this.transitionState.progress = Math.min(
      this.elapsed / this.transitionState.duration,
      1
    )
    this.transitionState.progress = this.easing(this.transitionState.progress)

    if (this.transitionState.progress >= 1) {
      const completed = this.transitionState
      this.transitionState = null
      return completed
    }

    return this.transitionState
  }

  interpolateConfig(from: WeatherConfig, to: WeatherConfig, progress: number): WeatherConfig {
    const fromAmbient = new THREE.Color(from.ambientColor)
    const toAmbient = new THREE.Color(to.ambientColor)
    const fromDirectional = new THREE.Color(from.directionalColor)
    const toDirectional = new THREE.Color(to.directionalColor)
    const fromIndoor = new THREE.Color(from.indoorLightColor)
    const toIndoor = new THREE.Color(to.indoorLightColor)
    const fromFog = new THREE.Color(from.fogColor)
    const toFog = new THREE.Color(to.fogColor)

    return {
      type: progress > 0.5 ? to.type : from.type,
      ambientIntensity: THREE.MathUtils.lerp(from.ambientIntensity, to.ambientIntensity, progress),
      ambientColor: fromAmbient.lerp(toAmbient, progress).getHexString(),
      directionalIntensity: THREE.MathUtils.lerp(from.directionalIntensity, to.directionalIntensity, progress),
      directionalColor: fromDirectional.lerp(toDirectional, progress).getHexString(),
      directionalPosition: [
        THREE.MathUtils.lerp(from.directionalPosition[0], to.directionalPosition[0], progress),
        THREE.MathUtils.lerp(from.directionalPosition[1], to.directionalPosition[1], progress),
        THREE.MathUtils.lerp(from.directionalPosition[2], to.directionalPosition[2], progress)
      ],
      fogDensity: THREE.MathUtils.lerp(from.fogDensity, to.fogDensity, progress),
      fogColor: fromFog.lerp(toFog, progress).getHexString(),
      indoorLightIntensity: THREE.MathUtils.lerp(from.indoorLightIntensity, to.indoorLightIntensity, progress),
      indoorLightColor: fromIndoor.lerp(toIndoor, progress).getHexString(),
      particleCount: Math.round(THREE.MathUtils.lerp(from.particleCount, to.particleCount, progress)),
      particleSpeed: THREE.MathUtils.lerp(from.particleSpeed, to.particleSpeed, progress)
    }
  }

  isTransitioning(): boolean {
    return this.transitionState !== null
  }

  getProgress(): number {
    return this.transitionState?.progress ?? 0
  }

  dispose(): void {
    this.transitionState = null
  }
}
