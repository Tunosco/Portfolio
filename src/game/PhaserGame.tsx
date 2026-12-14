import { useEffect, useRef } from 'react'
import type Phaser from 'phaser'
import { isTouch } from '../state/store'

/** Monte le jeu Phaser dans un conteneur React (une seule instance). */
export function PhaserGame() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let game: Phaser.Game | null = null
    let cancelled = false
    // Phaser ne relit la taille du conteneur que toutes les 500 ms : sans ça, l'apparition du HUD décale le canvas puis le redimensionne d'un coup
    const resize = new ResizeObserver(() => {
      if (game) game.scale.dirty = true
    })
    resize.observe(host.current!)
    // Phaser et les scènes sont chargés à part : le menu et les fenêtres s'affichent sans les attendre.
    // Les textes du jeu utilisent la police pixel : on attend aussi qu'elle soit prête.
    void Promise.all([
      import('phaser'),
      import('./scenes/BootScene'),
      import('./scenes/CityScene'),
      document.fonts.load('12px "Pixelify Sans"').catch(() => undefined),
    ]).then(([{ default: PhaserLib }, { BootScene }, { CityScene }]) => {
      if (cancelled || !host.current) return
      game = new PhaserLib.Game({
        type: PhaserLib.AUTO,
        parent: host.current,
        backgroundColor: '#070b14',
        pixelArt: true,
        roundPixels: true,
        antialias: false,
        scale: { mode: PhaserLib.Scale.RESIZE, width: '100%', height: '100%' },
        // tactile : un pas de physique par image affichée, sinon le déplacement saccade sur les écrans 90 / 120 Hz
        physics: { default: 'arcade', arcade: { debug: false, fixedStep: !isTouch() } },
        maxLights: 24,
        banner: false,
        scene: [BootScene, CityScene],
      } as Phaser.Types.Core.GameConfig)
      // accès de débogage en développement uniquement (tests navigateur)
      if (import.meta.env.DEV) (window as unknown as { __game: Phaser.Game }).__game = game
    })
    return () => {
      cancelled = true
      resize.disconnect()
      game?.destroy(true)
    }
  }, [])

  return <div ref={host} className="game-host" aria-hidden="true" />
}
