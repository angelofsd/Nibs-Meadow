import Phaser from 'phaser';
import './style.css';
import { PondScene } from './games/meadow/PondScene';
import { keepFresh } from './toybox/updates';

keepFresh();

const game = new Phaser.Game({
  type: Phaser.WEBGL, parent: 'game', width: innerWidth, height: innerHeight, backgroundColor: '#c6ecf2', scene: PondScene, banner: false, disableContextMenu: true,
  scale: { mode: Phaser.Scale.NONE }, input: { activePointers: 10, touch: true, mouse: { preventDefaultWheel: true } }, audio: { noAudio: true }, render: { powerPreference: 'high-performance', antialias: true }, fps: { target: 60 },
});
if (import.meta.env.DEV) Object.assign(window, { game });
