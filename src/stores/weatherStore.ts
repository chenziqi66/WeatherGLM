import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { WeatherType, WeatherConfig } from '@/vite-env.d'

export const useWeatherStore = defineStore('weather', () => {
  const currentWeather = ref<WeatherType>('sunny')
  const targetWeather = ref<WeatherType>('sunny')
  const isTransitioning = ref(false)
  const transitionProgress = ref(0)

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

  const currentConfig = computed(() => weatherConfigs[currentWeather.value])
  const targetConfig = computed(() => weatherConfigs[targetWeather.value])

  function setWeather(weather: WeatherType, transitionDuration: number = 2000) {
    if (weather === currentWeather.value && !isTransitioning.value) return
    
    targetWeather.value = weather
    isTransitioning.value = true
    transitionProgress.value = 0
    
    return transitionDuration
  }

  function updateTransition(progress: number) {
    transitionProgress.value = progress
    if (progress >= 1) {
      completeTransition()
    }
  }

  function completeTransition() {
    currentWeather.value = targetWeather.value
    isTransitioning.value = false
    transitionProgress.value = 0
  }

  return {
    currentWeather,
    targetWeather,
    isTransitioning,
    transitionProgress,
    currentConfig,
    targetConfig,
    weatherConfigs,
    setWeather,
    updateTransition,
    completeTransition
  }
})
