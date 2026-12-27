/** A drive says how much each animation channel moves a property, e.g. { tail: 1, arm: -0.5 }. */
export type Drive = Record<string, number>;

/** One drawn piece of an actor. Coordinates are in the actor's own drawing space, y down. */
export interface PartDef {
  name: string;
  svg?: string;
  /** A joint: children move with it. */
  group?: PartDef[];
  pivot: [number, number];
  r?: Drive; x?: Drive; y?: Drive; sx?: Drive; sy?: Drive; a?: Drive;
  /** Starting scale, for parts that grow from nothing (a tongue). */
  rest?: { sx?: number; sy?: number; a?: number };
  /** Only shown while the actor's face or form matches, e.g. ['eyes', 'happy']. Several values: 'a|b'. */
  when?: [string, string];
  /** Hidden while floating in water (feet). */
  dry?: boolean;
  blink?: boolean;
}

/** Where something can be worn. Hats stack; the other places hold one thing each. */
export type Slot = 'head' | 'face' | 'neck' | 'back';
export interface Perch { joint: string; x: number; y: number; scale?: number }

export interface ActorDef {
  id: string;
  kind: 'creature' | 'prop' | 'food' | 'hat' | 'flyer' | 'bubble' | 'arrow';
  view: [number, number];
  scale: number;
  /** The point that stands on the ground. */
  base: [number, number];
  /** Touch circle centre in drawing space, and radius in world units (never below the 2 cm minimum). */
  hit: { x: number; y: number; r: number };
  parts: PartDef[];
  /** Constant gentle movement: channel -> [amount, cycles per second, phase]. */
  idle?: Record<string, [number, number, number?]>;
  /** Starting face and form. Others are switched to by reactions. */
  look?: Record<string, string>;
  /** Tap reactions. Shuffled, or stepped through when order is 'seq'. */
  reactions: string[];
  order?: 'shuffle' | 'seq';
  /** Every n-th tap plays this hidden surprise instead. */
  secret?: { every: number; play: string };
  draggable?: boolean;
  /** Dragging from this pulls out a new one of these. */
  gives?: string;
  /** Food that waits where it lies: nobody wanders over to eat it, and it does not tidy itself away. */
  keeps?: boolean;
  /** Creature extras. */
  slots?: Partial<Record<Slot, Perch>>;
  mouth?: [number, number];
  onEat?: string; onMeet?: string; onSplash?: string; onHat?: string; onLift?: string;
  /** Form shown while resting unnoticed in the water. */
  shy?: string;
  /** What eating this does. */
  effect?: string;
  /** Things to wear: where they go, how much room they take in a stack of hats, and what the wearer does when tapped. */
  wear?: Slot; tall?: number; power?: string;
  /** Its own version of shared sounds: laughing, cheering, talking, yawning. */
  voices?: Record<string, string>;
  /** Pitch multiplier for its sounds. */
  voice?: number;
  shadow?: number;
  flat?: boolean;
}

/** Things that happen part way through a reaction. */
export type Cue =
  | [at: number, what: 'sound', name: string, rate?: number]
  | [at: number, what: 'fx', name: string, count: number, dx?: number, dy?: number]
  | [at: number, what: 'event', name: string];

export interface ReactionDef {
  time: number;
  /** Channel -> [second, value] keys, eased between. */
  move?: Record<string, [number, number][]>;
  /** Channel -> [amount, cycles per second, from, to]. */
  shake?: Record<string, [number, number, number?, number?]>;
  /** Face and form changes at a given second. */
  look?: [number, Record<string, string>][];
  cues?: Cue[];
}

export interface Placed { id: string; x: number; y: number; depth?: number; /** 1 = moves with the ground, 0 = fixed to the sky */ parallax?: number; scale?: number; note?: number; flip?: boolean }
