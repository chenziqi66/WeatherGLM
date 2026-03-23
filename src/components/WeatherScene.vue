<script setup lang="ts">
import { ref } from 'vue'
import { useWeatherScene } from '@/composables/useWeatherScene'
import type { WeatherType } from '@/vite-env.d'

const { containerRef, setWeather } = useWeatherScene()

const weatherButtons: { type: WeatherType; label: string; icon: string }[] = [
  { type: 'sunny', label: '晴天', icon: '☀️' },
  { type: 'rainy', label: '雨天', icon: '🌧️' },
  { type: 'snowy', label: '雪天', icon: '❄️' },
  { type: 'dusk', label: '黄昏', icon: '🌅' }
]

const activeWeather = ref<WeatherType>('sunny')

const handleWeatherChange = (weather: WeatherType) => {
  activeWeather.value = weather
  setWeather(weather, 2000)
}
</script>

<template>
  <div class="weather-scene-container">
    <div ref="containerRef" class="scene-canvas"></div>
    
    <div class="weather-controls">
      <div class="controls-title">天气切换</div>
      <div class="button-group">
        <button
          v-for="btn in weatherButtons"
          :key="btn.type"
          :class="['weather-btn', { active: activeWeather === btn.type }]"
          @click="handleWeatherChange(btn.type)"
        >
          <span class="icon">{{ btn.icon }}</span>
          <span class="label">{{ btn.label }}</span>
        </button>
      </div>
    </div>

    <div class="info-panel">
      <h3>WeatherGLM 天气模块</h3>
      <ul>
        <li>鼠标拖拽旋转视角</li>
        <li>滚轮缩放场景</li>
        <li>点击按钮切换天气</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.weather-scene-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.scene-canvas {
  width: 100%;
  height: 100%;
}

.weather-controls {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 16px 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.controls-title {
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 12px;
  letter-spacing: 2px;
}

.button-group {
  display: flex;
  gap: 12px;
}

.weather-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 20px;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 80px;
}

.weather-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.weather-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.weather-btn .icon {
  font-size: 24px;
}

.weather-btn .label {
  font-size: 12px;
  font-weight: 500;
}

.info-panel {
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 16px 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #fff;
}

.info-panel h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  font-weight: 600;
}

.info-panel ul {
  margin: 0;
  padding-left: 20px;
  font-size: 13px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.8);
}
</style>
