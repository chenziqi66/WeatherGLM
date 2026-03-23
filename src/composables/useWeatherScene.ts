import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useWeatherStore } from '@/stores/weatherStore'
import { SceneController } from '@/three/core/SceneController'
import type { WeatherType } from '@/vite-env.d'

export function useWeatherScene() {
  const containerRef = ref<HTMLElement | null>(null)
  const sceneController = ref<SceneController | null>(null)
  const weatherStore = useWeatherStore()
  const isInitialized = ref(false)

  const initScene = () => {
    if (!containerRef.value) return

    sceneController.value = new SceneController(containerRef.value)
    sceneController.value.start()
    isInitialized.value = true
  }

  const setWeather = (weather: WeatherType, duration: number = 2000) => {
    if (!sceneController.value) return
    
    const transitionDuration = weatherStore.setWeather(weather, duration)
    sceneController.value.setWeather(weather, transitionDuration)
  }

  const dispose = () => {
    if (sceneController.value) {
      sceneController.value.dispose()
      sceneController.value = null
      isInitialized.value = false
    }
  }

  onMounted(() => {
    initScene()
  })

  onUnmounted(() => {
    dispose()
  })

  watch(
    () => weatherStore.targetWeather,
    (newWeather) => {
      if (sceneController.value && sceneController.value.getCurrentWeather() !== newWeather) {
        sceneController.value.setWeather(newWeather)
      }
    }
  )

  return {
    containerRef,
    sceneController,
    isInitialized,
    setWeather,
    dispose
  }
}
