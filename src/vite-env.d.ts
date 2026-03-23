/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

export type WeatherType = 'sunny' | 'rainy' | 'snowy' | 'dusk'

export interface WeatherConfig {
  type: WeatherType
  ambientIntensity: number
  ambientColor: string
  directionalIntensity: number
  directionalColor: string
  directionalPosition: [number, number, number]
  fogDensity: number
  fogColor: string
  indoorLightIntensity: number
  indoorLightColor: string
  particleCount: number
  particleSpeed: number
}

export interface WeatherTransition {
  from: WeatherType
  to: WeatherType
  duration: number
  progress: number
}

export interface ParticleConfig {
  count: number
  size: number
  speed: number
  direction: [number, number, number]
  color: string
  opacity: number
}
