import * as THREE from 'three'
import type { WeatherType } from '@/vite-env.d'

export class RainTextureSystem {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private texture: THREE.CanvasTexture
  private drops: RainDrop[] = []
  private isActive: boolean = false
  private opacity: number = 0

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = 512
    this.canvas.height = 512
    this.ctx = this.canvas.getContext('2d')!
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.wrapS = THREE.RepeatWrapping
    this.texture.wrapT = THREE.RepeatWrapping
    
    this.initDrops()
  }

  private initDrops(): void {
    for (let i = 0; i < 50; i++) {
      this.drops.push(new RainDrop(
        Math.random() * this.canvas.width,
        Math.random() * this.canvas.height,
        1 + Math.random() * 3,
        2 + Math.random() * 4
      ))
    }
  }

  setWeather(weather: WeatherType): void {
    this.isActive = weather === 'rainy'
  }

  update(deltaTime: number): void {
    if (!this.isActive && this.opacity <= 0) return

    const targetOpacity = this.isActive ? 0.7 : 0
    this.opacity = THREE.MathUtils.lerp(this.opacity, targetOpacity, 0.05)

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

    if (this.opacity > 0.01) {
      this.ctx.fillStyle = `rgba(100, 120, 140, ${this.opacity * 0.3})`
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

      this.drops.forEach(drop => {
        drop.update(deltaTime)
        drop.draw(this.ctx, this.opacity)
      })

      this.drawWaterStreams()
    }

    this.texture.needsUpdate = true
  }

  private drawWaterStreams(): void {
    const streamCount = 8
    for (let i = 0; i < streamCount; i++) {
      const x = (this.canvas.width / streamCount) * i + Math.random() * 20
      const height = 100 + Math.random() * 150
      const width = 2 + Math.random() * 3

      const gradient = this.ctx.createLinearGradient(x, 0, x, height)
      gradient.addColorStop(0, `rgba(150, 180, 200, 0)`)
      gradient.addColorStop(0.3, `rgba(150, 180, 200, ${this.opacity * 0.5})`)
      gradient.addColorStop(1, `rgba(150, 180, 200, 0)`)

      this.ctx.fillStyle = gradient
      this.ctx.fillRect(x, 0, width, height)
    }
  }

  getTexture(): THREE.CanvasTexture {
    return this.texture
  }

  dispose(): void {
    this.texture.dispose()
  }
}

class RainDrop {
  private x: number
  private y: number
  private length: number
  private speed: number
  private opacity: number = 0
  private maxOpacity: number
  private life: number = 0
  private maxLife: number

  constructor(x: number, y: number, length: number, speed: number) {
    this.x = x
    this.y = y
    this.length = length
    this.speed = speed
    this.maxOpacity = 0.3 + Math.random() * 0.4
    this.maxLife = 1000 + Math.random() * 2000
    this.life = Math.random() * this.maxLife
  }

  update(deltaTime: number): void {
    this.y += this.speed * deltaTime * 60
    this.life += deltaTime * 1000

    if (this.y > 512) {
      this.y = -this.length
      this.x = Math.random() * 512
    }

    const lifeRatio = this.life / this.maxLife
    if (lifeRatio < 0.2) {
      this.opacity = (lifeRatio / 0.2) * this.maxOpacity
    } else if (lifeRatio > 0.8) {
      this.opacity = ((1 - lifeRatio) / 0.2) * this.maxOpacity
    } else {
      this.opacity = this.maxOpacity
    }

    if (this.life >= this.maxLife) {
      this.life = 0
      this.x = Math.random() * 512
      this.y = Math.random() * 512
    }
  }

  draw(ctx: CanvasRenderingContext2D, globalOpacity: number): void {
    const finalOpacity = this.opacity * globalOpacity
    ctx.strokeStyle = `rgba(180, 200, 220, ${finalOpacity})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(this.x, this.y)
    ctx.lineTo(this.x, this.y + this.length)
    ctx.stroke()
  }
}
