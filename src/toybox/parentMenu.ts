/** Grown-ups only: hold a corner for 3 seconds. Pictures, no words. */
export class ParentMenu {
  private ring: HTMLElement; private box: HTMLElement; private since = 0; private holding = false; open = false;
  constructor(private act: { muted(): boolean; mute(on: boolean): void; restart(): void; opened(): void }) {
    document.querySelectorAll('.toybox-ui').forEach(e => e.remove());
    const icon = (d: string) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    this.ring = document.createElement('div'); this.ring.className = 'toybox-ui toybox-ring';
    this.box = document.createElement('div'); this.box.className = 'toybox-ui toybox-menu'; this.box.hidden = true; this.box.setAttribute('role', 'dialog'); this.box.setAttribute('aria-label', 'Parent menu');
    this.box.innerHTML = `<div><button data-a="mute"></button><button data-a="restart" aria-label="Start again">${icon('<path d="M38 14v10H28"/><path d="M37 24a14 14 0 1 0 0 8"/>')}</button><button data-a="close" aria-label="Back to the game">${icon('<path d="M16 10l22 14-22 14z" fill="currentColor"/>')}</button></div>`;
    document.body.append(this.ring, this.box);
    const mute = this.box.querySelector<HTMLButtonElement>('[data-a=mute]')!;
    const paint = () => { const m = act.muted(); mute.setAttribute('aria-label', m ? 'Turn sound on' : 'Turn sound off'); mute.innerHTML = icon('<path d="M8 19h7l10-8v26l-10-8H8z" fill="currentColor"/>' + (m ? '<path d="M33 19l9 10M42 19l-9 10"/>' : '<path d="M32 18q4 6 0 12M38 13q8 11 0 22"/>')); };
    paint();
    this.box.addEventListener('click', e => {
      const a = (e.target as Element).closest('button')?.dataset.a;
      if (a === 'mute') { act.mute(!act.muted()); paint(); return; }
      if (a === 'restart') act.restart();
      if (a || e.target === this.box) this.close();
    });
  }
  hold(on: boolean) { this.holding = on && !this.open; this.since = 0; this.ring.style.setProperty('--k', '0'); }
  private close() { this.box.hidden = true; this.open = false; }
  update(dt: number) {
    if (!this.holding) return;
    this.since += dt; this.ring.style.setProperty('--k', String(Math.max(0, Math.min(1, (this.since - 0.6) / 2.4))));   // nothing shows at first, so it does not invite little fingers
    if (this.since >= 3) { this.hold(false); this.open = true; this.box.hidden = false; this.act.opened(); this.box.querySelector('button')!.focus(); }
  }
}
