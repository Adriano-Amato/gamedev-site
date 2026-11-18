import type { DevlogEntry } from "../types";

export const devlogEntries: DevlogEntry[] = [
  {
    id: "log-01",
    label: "LOG 01",
    title: "Pooling tiles instead of spawning them",
    tag: "Unity",
    source: "Tower of Color",
    paragraphs: [
      [
        "Tower of Color spawns a lot of tiles. Instantiating and destroying them one by one is the kind of cost that never shows up in a prototype and absolutely shows up on a phone.",
      ],
      [
        "The fix was a ",
        { code: "TileSpawner" },
        " singleton with a pool that keeps a configurable minimum and maximum. Towers ask the spawner for a tile, and release it when the tile is destroyed. The choice of which tile to spawn lives in ",
        { code: "CreatedTile()" },
        ", so the pool does not need to know anything about game rules.",
      ],
      [
        "The same pass caught two smaller things: barrel materials now use GPU instancing, and non-interactive UI images no longer act as raycast targets. None of it is glamorous. All of it buys frame time.",
      ],
    ],
  },
  {
    id: "log-02",
    label: "LOG 02",
    title: "A mission system made of small pieces",
    tag: "Architecture",
    source: "Tower of Color",
    paragraphs: [
      [
        "The mission system in Tower of Color separates static data from runtime state. ",
        { code: "MissionInfoSO" },
        " holds the id, display name, prerequisites and ordered steps. A ",
        { code: "Mission" },
        " object holds the current step and the per-step state.",
      ],
      [
        "Steps are an abstract ",
        { code: "MissionStep" },
        " class, so a new kind of objective is a new subclass rather than another branch in a manager. An ",
        { code: "EventManager" },
        " broadcasts step and mission changes; I moved its initialization into project settings so it runs before any ",
        { code: "OnEnable" },
        " and avoids race conditions.",
      ],
      [
        "Progress is saved to PlayerPrefs as JSON. That was fine for a technical test, but a real project should use a dedicated save system — and encrypt it.",
      ],
    ],
  },
  {
    id: "log-03",
    label: "LOG 03",
    title: "Make the next reward cheap",
    tag: "Design",
    source: "Tower of Color",
    paragraphs: [
      [
        "Tower of Color gives the player a new ball after each mission. The ",
        { code: "GameManager" },
        " swaps the projectile prefab; the only new asset a designer needs is a 3D model.",
      ],
      [
        "It is a small decision with a large effect on production: adding content becomes an art task and a data entry, not a code change. I look for that shape in every system now — what does someone need to touch to add the next one?",
      ],
      [
        "The trade-off is upfront structure. ScriptableObjects and events take longer to set up than a hard-coded list. They pay for themselves the second time someone adds a mission without opening the manager.",
      ],
    ],
  },
  {
    id: "log-04",
    label: "LOG 04",
    title: "The green band that forgives a shot",
    tag: "Game feel",
    source: "BBall Shootout",
    paragraphs: [
      [
        "The first version of BBall's shot was timing-based: hold the ball, release, hope. Power came from a hidden clock, so two gestures that looked identical could produce very different arcs. The rewrite made power visible instead: drag length sets the speed, drag angle sets the aim.",
      ],
      [
        "The speed itself is solved from the release point, not tuned per court. Drag length is normalised between a minimum and maximum swipe — by screen height, so a phone and a desktop browser feel the same — and the middle 55% uses the solved speed exactly. Outside that band the multiplier eases smoothly to ±12%, so a weak swipe falls short and a strong one flies long without turning the shot into a coin flip.",
      ],
      [
        "The width of the band is the design decision. It is forgiving enough to feel like a skill game rather than a precision test, but the edges still produce readable misses. Aim stays separate: the swipe angle becomes a clamped yaw, with a small assist near the centre. The same control model works for free throws, threes and corner threes because the solver already knows the distance.",
      ],
    ],
  },
  {
    id: "log-05",
    label: "LOG 05",
    title: "Two triggers, one honest basket",
    tag: "Scoring",
    source: "BBall Shootout",
    paragraphs: [
      [
        "A trigger under the rim is easy to cross by accident. A ball dragged through the hoop while still in the player's hand, a ball bouncing up from below, or a rim rattle can all hit the same collider as a clean basket. BBall uses two triggers to make the sequence unambiguous.",
      ],
      [
        "The upper trigger sits at rim height and arms the lower one only when the ball is not held or kinematic and is no longer moving upward. The lower trigger counts only while the upper one is armed. A basket increments the score and the on-a-roll counter, then clears the arm. Anything that arrives out of order marks the sequence invalid.",
      ],
      [
        { code: "SceneController.SpawnBall" },
        " clears the invalid flag, so one bad sequence does not poison the next shot. It is a small state machine rather than a physics trick, and it is the difference between “the ball touched the hoop” and “the ball went through it”.",
      ],
    ],
  },
  {
    id: "log-06",
    label: "LOG 06",
    title: "Enemy swarms that push apart",
    tag: "Enemy AI",
    source: "Clumsy Spaceships",
    paragraphs: [
      [
        "Straight chase steering makes every enemy take the same line to the player, which reads as a conga line rather than a swarm. Clumsy Spaceships adds a boids-style separation pass before the chase: each enemy scans a short radius for other enemies and asteroids.",
      ],
      [
        "Neighbours contribute a push vector scaled by inverse distance, so a close ship pushes harder than a distant one. The average push becomes the movement for that frame. When the scan finds nothing, the enemy falls back to moving toward the player.",
      ],
      [
        "Separation and chase are mutually exclusive in this version, so a crowded enemy can stop pursuing for a moment. That is the trade-off that keeps the movement loose and readable, and it is easy to tune with one radius and one speed. The A* controller in the same repository takes the more expensive route; the spawned prefab uses this one.",
      ],
    ],
  },
  {
    id: "log-07",
    label: "LOG 07",
    title: "Why the A* prototype stayed a prototype",
    tag: "Navigation",
    source: "Clumsy Spaceships",
    paragraphs: [
      [
        "The Clumsy Spaceships repository still contains an A* enemy controller. It builds a 2D grid graph in the gameplay scene, requests a path only when the seeker is idle, and pushes the rigidbody toward one waypoint at a time. The search itself comes from the A* Pathfinding Project; the project code is the integration around it.",
      ],
      [
        "It was a useful experiment, but it was not the controller the playable build needed. The spawned enemy prefab uses ",
        { code: "EnemyMove" },
        ": direct chase plus separation. That is cheaper to run for a swarm, simpler to tune, and it gives the loose, clumsy flight path the game is named after.",
      ],
      [
        "The prototype is still worth keeping because it documents the alternative: grid setup, repath throttling and waypoint steering are all there. The lesson was not that A* is wrong, but that the simplest steering model that produces the right feel is usually the one that ships.",
      ],
    ],
  },
];
