/** After a quiet spell, gently wiggles something on screen worth trying. */
export class Hints {
  private quiet = 0; private last: unknown;
  constructor(private after: number, private options: () => { wiggle(): void }[]) {}
  touched() { this.quiet = 0; }
  update(dt: number, busy: boolean) {
    if (busy) { this.quiet = 0; return; }
    this.quiet += dt; if (this.quiet < this.after) return;
    this.quiet = this.after - 3.5;
    const all = this.options(), fresh = all.filter(o => o !== this.last), pick = (fresh.length ? fresh : all)[Math.floor(Math.random() * (fresh.length || all.length))];
    this.last = pick; pick?.wiggle();
  }
}
