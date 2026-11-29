import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene'
import { CityScene } from './scenes/CityScene'

/** Monte le jeu Phaser dans un conteneur React (une seule instance). */
export function PhaserGame() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let game: Phaser.Game | null = null
    let cancelled = false
    // les textes du jeu utilisent la police pixel : on attend qu'elle soit prête
    void document.fonts.load('12px "Pixelify Sans"').finally(() => {
      if (cancelled || !host.current) return
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host.current,
        backgroundColor: '#070b14',
        pixelArt: true,
        roundPixels: true,
        antialias: false,
        scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
        physics: { default: 'arcade', arcade: { debug: false } },
        maxLights: 24,
        banner: false,
        scene: [BootScene, CityScene],
      } as Phaser.Types.Core.GameConfig)
      // accès de débogage en développement uniquement (tests navigateur)
      if (import.meta.env.DEV) (window as unknown as { __game: Phaser.Game }).__game = game
    })
    return () => {
      cancelled = true
      game?.destroy(true)
    }
  }, [])

  return <div ref={host} className="game-host" aria-hidden="true" />
}
