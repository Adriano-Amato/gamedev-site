import type { Project } from "../types";

/**
 * Single source of truth for the work grid and the case-study dialogs.
 *
 * Media contract: every cover and capture is a 16:9 master. `gallery` accepts
 * `{ src, alt, label?, focus? }`; `focus` maps to CSS object-position.
 */
export const projects: Project[] = [
  {
    id: "gladiator-imperium",
    title: "Gladiator Imperium",
    card: {
      size: "lg",
      status: "studio",
      year: "2025",
      cta: "App Store",
      description:
        "A battle-manager game for iOS: hire and train gladiators, equip power-ups and fight up the ranks to Rome, with an economy that pushes players to refresh the roster now and then.",
      tags: ["Mobile", "Game economy", "Cosmetics"],
      meta: ["Spicy Sparks · iOS", "Released May 2025"],
      hit: {
        kind: "link",
        href: "https://apps.apple.com/app/gladiator-imperium/id6745550481",
        label: "View Gladiator Imperium on the App Store",
      },
    },
    eyebrow: "Studio / 01 — 2025",
    status: "Studio project",
    year: "2025",
    image: "assets/img/cover-gladiator-imperium.svg",
    imageAlt:
      "Gladiator Imperium cover art: a geometric gladiator helmet above arena arcs",
    imageFocus: "50% 45%",
    gallery: [],
    lead: "A battle-manager game for iOS: hire and train gladiators, equip power-ups and fight up the ranks to Rome, with an economy that pushes players to refresh the roster now and then.",
    facts: [
      ["Role", "Game developer"],
      ["Studio", "Spicy Sparks"],
      ["Platform", "iOS"],
      ["Release", "May 2025"],
    ],
    body: [
      "Gladiator Imperium is a battle-manager game for iOS built around a gladiator roster: hire and train fighters, equip power-ups and climb the ranks toward Rome.",
      "The economy asks players to refresh the roster now and then, and the cosmetic layer gives the collection a longer tail. This is a public dossier rather than a code case study — the App Store listing below carries the released build, and studio code stays off the page.",
    ],
    highlights: [
      "Worked on a mobile battle-manager game at Spicy Sparks.",
      "Focused on the game economy and cosmetic systems.",
      "The game shipped on the App Store in May 2025.",
    ],
    tags: ["Mobile", "Game economy", "Cosmetics"],
    devlog: false,
    build: {
      url: "https://apps.apple.com/app/gladiator-imperium/id6745550481",
      label: "Open on the App Store",
    },
    vats: {
      head: { label: "Mobile", chance: 74 },
      torso: { label: "Economy", chance: 91 },
    },
  },
  {
    id: "battle-rivals",
    title: "Battle Rivals",
    card: {
      size: "sm",
      status: "studio",
      year: "2023–24",
      cta: "LinkedIn",
      description:
        "A Miniclip clan-strategy game: build a clan with friends, position troops and fight real-time battles to climb the ranks.",
      tags: ["Mobile", "Strategy", "Clans"],
      meta: ["Miniclip", "Sep 2023 — Sep 2024"],
      hit: {
        kind: "link",
        href: "https://www.linkedin.com/in/adrianoloved",
        label:
          "View Adriano Amato's LinkedIn profile for the Battle Rivals project",
      },
    },
    eyebrow: "Studio / 02 — 2023–24",
    status: "Studio project",
    year: "2023–24",
    image: "assets/img/cover-battle-rivals.svg",
    imageAlt:
      "Battle Rivals cover art: two clan banners facing off across a tactical map with troop markers",
    imageFocus: "50% 45%",
    gallery: [],
    lead: "A Miniclip clan-strategy game: build a clan with friends, position troops and fight real-time battles to climb the ranks.",
    facts: [
      ["Role", "Game developer"],
      ["Studio", "Miniclip"],
      ["Platform", "Mobile"],
      ["Tenure", "2023–24"],
    ],
    body: [
      "Battle Rivals is a real-time clan-strategy game from Miniclip. Players build a clan with friends, place troops and fight to climb the ranks.",
      "Miniclip sunset the game in March 2026 and removed its store listing, so this dossier stays anchored to the public role history. The LinkedIn profile below is the link that remains live.",
    ],
    highlights: [
      "Worked on Miniclip's clan-strategy game between September 2023 and September 2024.",
      "The game combined clan building, troop positioning and real-time battles.",
    ],
    tags: ["Mobile", "Strategy", "Clans"],
    devlog: false,
    build: {
      url: "https://www.linkedin.com/in/adrianoloved",
      label: "View role history",
    },
    vats: {
      head: { label: "Mobile", chance: 69 },
      torso: { label: "Strategy", chance: 88 },
    },
  },
  {
    id: "golf-strike",
    title: "Golf Strike",
    card: {
      size: "sm",
      status: "studio",
      year: "2022–24",
      cta: "Google Play",
      description:
        "A Miniclip multiplayer golf game. I mainly worked on live-service implementation, with a bit of testing alongside it.",
      tags: ["Live service", "Testing", "Mobile"],
      meta: ["Miniclip", "6-player online golf"],
      hit: {
        kind: "link",
        href: "https://play.google.com/store/apps/details?id=games.onebutton.golfstrike",
        label: "View Golf Strike on Google Play",
      },
    },
    eyebrow: "Studio / 03 — 2022–24",
    status: "Studio project",
    year: "2022–24",
    image: "assets/img/cover-golf-strike.svg",
    imageAlt:
      "Golf Strike cover art: a golf ball on a tee with a dotted shot arc toward a flag",
    imageFocus: "50% 45%",
    gallery: [],
    lead: "A Miniclip multiplayer golf game. I mainly worked on live-service implementation, with a bit of testing alongside it.",
    facts: [
      ["Role", "Game developer"],
      ["Studio", "Miniclip"],
      ["Platform", "Mobile"],
      ["Mode", "6-player online"],
    ],
    body: [
      "Golf Strike is a Miniclip multiplayer golf game with six-player online matches.",
      "My work centred on live-service implementation, with testing support alongside it. This is a public dossier rather than a code case study; the Google Play listing below carries the released build.",
    ],
    highlights: [
      "Worked on live-service implementation for a multiplayer mobile golf game.",
      "Supported testing alongside development.",
    ],
    tags: ["Live service", "Testing", "Mobile"],
    devlog: false,
    build: {
      url: "https://play.google.com/store/apps/details?id=games.onebutton.golfstrike",
      label: "Open on Google Play",
    },
    vats: {
      head: { label: "Live service", chance: 63 },
      torso: { label: "Mobile", chance: 94 },
    },
  },
  {
    id: "baseball-home-run",
    title: "Baseball Home Run",
    card: {
      size: "lg",
      status: "studio",
      year: "2022–24",
      cta: "Trailer",
      description:
        "Main developer on a Miniclip baseball game: revamped the UI, built progression and metagame systems, and wrote an autonomous script for reproducing bugs.",
      tags: ["Main developer", "UI", "Metagame", "Tooling"],
      meta: ["Miniclip", "Launch trailer"],
      hit: {
        kind: "link",
        href: "https://www.youtube.com/watch?v=YI7q1x0HCAM",
        label: "Watch the Baseball Home Run launch trailer on YouTube",
      },
    },
    eyebrow: "Studio / 04 — 2022–24",
    status: "Studio project",
    year: "2022–24",
    image: "assets/img/cover-baseball-home-run.svg",
    imageAlt:
      "Baseball Home Run cover art: a baseball and bat under stadium lights with a home-run arc",
    imageFocus: "50% 45%",
    gallery: [],
    lead: "Main developer on a Miniclip baseball game: revamped the UI, built progression and metagame systems, and wrote an autonomous script for reproducing bugs.",
    facts: [
      ["Role", "Main developer"],
      ["Studio", "Miniclip"],
      ["Platform", "Mobile"],
      ["Public link", "Trailer"],
    ],
    body: [
      "Baseball Home Run is a Miniclip baseball game. I was the main developer on the project.",
      "The work covered a UI revamp, progression and metagame systems, plus an autonomous script for reproducing bugs. The game was sunset in October 2024, so the launch trailer below is the public link.",
    ],
    highlights: [
      "Main developer on the project.",
      "Revamped the UI and built progression and metagame systems.",
      "Wrote an autonomous script for reproducing bugs.",
    ],
    tags: ["Main developer", "UI", "Metagame", "Tooling"],
    devlog: false,
    build: {
      url: "https://www.youtube.com/watch?v=YI7q1x0HCAM",
      label: "Watch the launch trailer",
    },
    vats: {
      head: { label: "UI", chance: 77 },
      torso: { label: "Metagame", chance: 90 },
    },
  },
  {
    id: "golf-battle",
    title: "Golf Battle",
    card: {
      size: "lg",
      status: "studio",
      year: "2022–24",
      cta: "Google Play",
      description:
        "QA support for the main QA team on Miniclip's multiplayer mini-golf game.",
      tags: ["QA", "Testing", "Mobile"],
      meta: ["Miniclip", "QA support"],
      hit: {
        kind: "link",
        href: "https://play.google.com/store/apps/details?id=games.onebutton.golfbattle",
        label: "View Golf Battle on Google Play",
      },
    },
    eyebrow: "Studio / 05 — 2022–24",
    status: "Studio project",
    year: "2022–24",
    image: "assets/img/cover-golf-battle.svg",
    imageAlt:
      "Golf Battle cover art: a mini-golf ball rolling past a windmill toward a hole",
    imageFocus: "50% 45%",
    gallery: [],
    lead: "QA support for the main QA team on Miniclip's multiplayer mini-golf game.",
    facts: [
      ["Role", "QA support"],
      ["Studio", "Miniclip"],
      ["Platform", "Mobile"],
      ["Mode", "Multiplayer mini-golf"],
    ],
    body: [
      "Golf Battle is Miniclip's multiplayer mini-golf game.",
      "I supported the main QA team on the project. This is a public dossier rather than a code case study; the Google Play listing below carries the released build.",
    ],
    highlights: [
      "Provided QA support for the main QA team.",
      "Worked on a multiplayer mini-golf game for mobile.",
    ],
    tags: ["QA", "Testing", "Mobile"],
    devlog: false,
    build: {
      url: "https://play.google.com/store/apps/details?id=games.onebutton.golfbattle",
      label: "Open on Google Play",
    },
    vats: {
      head: { label: "QA", chance: 84 },
      torso: { label: "Mobile", chance: 96 },
    },
  },
  {
    id: "bball-shootout",
    title: "BBall Shootout",
    card: {
      size: "sm",
      status: "personal",
      year: "2025",
      cta: "Case study",
      description:
        "A small Unity Android game made to get my hands dirty with the engine, built around a sport I love: drag to shoot, sink shots, unlock skins and protect a streak with rewarded ads.",
      tags: ["Unity", "Android", "Personal"],
      meta: ["Personal project", "Android build"],
      metaLink: {
        href: "https://play.google.com/store/apps/details?id=com.AdrLVD.BBallShootout",
        label: "Play on Google Play",
      },
      hit: { kind: "button", label: "Open case study: BBall Shootout" },
    },
    eyebrow: "Personal / 01 — 2025",
    status: "Personal project",
    year: "2025",
    image: "assets/img/cover-bball-shootout.svg",
    imageAlt:
      "BBall Shootout cover art: a basketball arcing toward a hoop above a court line",
    imageFocus: "50% 45%",
    gallery: [],
    vats: {
      head: { label: "Mobile", chance: 87 },
      torso: { label: "Unity", chance: 93 },
    },
    lead: "A one-thumb basketball game for Android: drag to shoot, sink shots, unlock skins and protect a streak with rewarded ads.",
    facts: [
      ["Role", "Solo developer"],
      ["Platform", "Android"],
      ["Engine", "Unity"],
      ["Store", "Google Play"],
    ],
    body: [
      "BBall Shootout is a small basketball game for Android. Drag the ball, release to shoot, and unlock skins by reaching score and “on a roll” thresholds. It was a deliberate excuse to get comfortable with Unity beyond tutorials: gameplay, UI, local saves, ads and the store build.",
      "The shooting model keeps the gesture simple without making it automatic. Launch elevation is fixed; a ballistic solver computes the speed needed to reach the rim from wherever the ball was released, and drag length decides whether the shot lands in the exact band or fades short or long.",
      "Around the shot, the project is a set of small single-owner systems: two triggers for scoring, one save owner for progress, table-driven unlock rules, runtime toasts and a rewarded-ad rollback for streaks. The result is a complete Play Store loop rather than a prototype scene.",
    ],
    highlights: [
      "Built the complete Android loop: drag-to-shoot input, scoring, skin unlocks, local saves and rewarded ads.",
      "Solved launch speed from the release point with a pure ballistic helper, so every court shares one control model instead of per-scene force constants.",
      "Split power from aim: drag length sets the speed through a wide exact band, drag angle yaws the shot, and misses stay readable.",
      "Made only descending balls through the rim count, with an upper trigger arming a lower one.",
      "Kept progress in one save owner with a defensive, version-tolerant file format.",
      "Moved unlock rules into per-mode tables, so a new skin milestone is one data row.",
      "Replaced Android-only toasts with a runtime uGUI/TMP canvas that also works on iOS and WebGL.",
      "Turned rewarded ads into a streak rollback that restores the previous on-a-roll value.",
    ],
    tags: ["Unity", "C#", "Android", "Physics", "Google Play"],
    devlog: true,
    build: {
      url: "https://play.google.com/store/apps/details?id=com.AdrLVD.BBallShootout",
      label: "Open on Google Play",
    },
    codeIntro:
      "Four excerpts: the ballistic solve, the drag-band power curve, the two-trigger score, and the per-mode unlock table. Each is a small piece with a single job, which is the shape the rest of the project follows.",
    code: [
      {
        path: "Assets/Scripts/GameLogic/BallisticSolver.cs",
        language: "C#",
        label: "Ballistic solver",
        note: "Given a start, a target and a fixed launch elevation, the helper solves the speed that makes the arc pass through the rim. Returning 0 for unreachable targets lets the shot code reject the attempt instead of launching something broken.",
        snippet: `
public static float SpeedToReach(Vector3 from, Vector3 to, float elevationDegrees)
{
    Vector3 delta = to - from;
    float distance = new Vector2(delta.x, delta.z).magnitude;
    float height = delta.y;

    if (distance < 0.0001f || Physics.gravity.sqrMagnitude < 0.0001f)
        return 0f;

    float angle = elevationDegrees * Mathf.Deg2Rad;
    float cos = Mathf.Cos(angle);
    float denominator = 2f * cos * cos * (distance * Mathf.Tan(angle) - height);

    if (denominator <= 0.0001f)
        return 0f;

    return Mathf.Sqrt(Physics.gravity.magnitude * distance * distance / denominator);
}
`,
      },
      {
        path: "Assets/Scripts/GameLogic/SwipeScriptD.cs",
        language: "C#",
        label: "Green band",
        note: "Drag length is normalised to 0–1 between a minimum and maximum swipe. The middle 55% uses the solved speed exactly; outside the band the multiplier eases to ±12%, so weak and strong shots miss short or long without feeling random.",
        snippet: `
float ComputeSpeedScale(float t)
{
    t = Mathf.Clamp01(t);

    float halfGreen = Mathf.Clamp(greenWidth, 0.01f, 0.99f) * 0.5f;
    float distanceFromCentre = Mathf.Abs(t - 0.5f);

    if (distanceFromCentre <= halfGreen)
        return 1f;

    float u = Mathf.InverseLerp(halfGreen, 0.5f, distanceFromCentre);
    u = Mathf.SmoothStep(0f, 1f, u);

    float sign = t < 0.5f ? -1f : 1f;
    return 1f + sign * Mathf.Max(0f, maxSpeedError) * u;
}
`,
      },
      {
        path: "Assets/Scripts/GameLogic/Score.cs",
        language: "C#",
        label: "Two-gate score",
        note: "The upper trigger arms the lower one only while the ball is falling and not held. A basket increments both counters and clears the arm; anything else marks the sequence invalid, so rim rattles and balls dragged through the hoop do not count.",
        snippet: `
Score above = scoreAbove != null ? scoreAbove.GetComponent<Score>() : null;

if (above != null && above.getScoreActive() && !isInvalid)
{
    score++;
    scoreOnARoll++;

    if (scoreOnARoll > 5 && effectObject != null)
        effectObject.Play();

    above.setScoreActive(false);
}
else
{
    isInvalid = true;
}
`,
      },
      {
        path: "Assets/Scripts/GameLogic/UnlockSkins.cs",
        language: "C#",
        label: "Unlock rules",
        note: "Each mode owns a table of rules: a metric, a threshold and the skin to grant. The update loop reads the score or the on-a-roll counter and calls the same Unlock for every row, so adding a milestone is data rather than control flow.",
        snippet: `
static readonly UnlockRule[] FreeThrowRules =
{
    new UnlockRule(Metric.Score, 10, 1),
    new UnlockRule(Metric.Score, 15, 2),
    new UnlockRule(Metric.Score, 20, 3),
    new UnlockRule(Metric.Score, 30, 4),
    new UnlockRule(Metric.Roll,  5, 5),
    new UnlockRule(Metric.Roll, 10, 6),
};

void Update()
{
    for (int i = 0; i < rules.Length; i++)
    {
        UnlockRule rule = rules[i];
        int value = rule.metric == Metric.Score ? scoreB.score : scoreB.scoreOnARoll;

        if (value >= rule.threshold)
            CarryOver.Unlock(rule.skinIndex);
    }
}
`,
      },
    ],
  },
  {
    id: "clumsy-spaceships",
    title: "Clumsy Spaceships",
    card: {
      size: "sm",
      status: "personal",
      year: "Prototype",
      cta: "Case study",
      description:
        "A Unity prototype built for an interview: an endless 2D space scroller with pointer steering, enemy waves and power-ups, plus an A* navigation experiment.",
      tags: ["Unity", "2D shooter", "A* prototype"],
      meta: ["Personal project", "HTML5 build"],
      metaLink: {
        href: "https://adrianolvd.itch.io/clumbsy-spaceships",
        label: "Play on itch.io",
      },
      hit: { kind: "button", label: "Open case study: Clumsy Spaceships" },
    },
    eyebrow: "Personal / 02 — Prototype",
    status: "Personal project",
    year: "Prototype",
    image: "assets/img/cover-clumsy-spaceships.svg",
    imageAlt:
      "Clumsy Spaceships cover art: a small spaceship following a dotted A-star path through asteroids",
    imageFocus: "50% 45%",
    gallery: [],
    vats: {
      head: { label: "Unity", chance: 79 },
      torso: { label: "A*", chance: 47 },
    },
    lead: "An endless 2D space scroller built as an interview prototype: pointer steering, escalating enemy waves and power-ups, plus an A* navigation experiment kept alongside the playable build.",
    facts: [
      ["Role", "Solo developer"],
      ["Context", "Interview prototype"],
      ["Engine", "Unity"],
      ["Build", "HTML5"],
    ],
    body: [
      "Clumsy Spaceships is an endless side-scrolling shooter: dodge asteroids, fight enemy waves, grab shield and shockwave pickups and keep the score climbing. I built it as an interview prototype and published the Unity WebGL build on itch.io.",
      "The gameplay is deliberately compact. The ship follows the pointer inside camera bounds, one weapon controller covers primary fire, the permanent double shot and the one-use shockwave, and a single Death component branches on tag to handle shield hits, enemy kills and scoring.",
      "Enemies combine direct chase with boids-style separation, so a swarm spreads around obstacles and each other instead of stacking into a line. The repository also keeps an A* Pathfinding Project experiment — a grid graph, throttled repathing and waypoint steering — but the spawned enemy prefab uses the simpler chase-and-separation controller.",
    ],
    highlights: [
      "Implemented pointer-following movement with camera clamping and Rigidbody2D.MovePosition, so mouse and touch share one control path.",
      "Built a single weapon controller for primary fire, the permanent double shot and the one-use shockwave.",
      "Kept one Death component on both player and enemies, branching on tag so shield hits, kills and scoring share a trigger path.",
      "Added boids-style separation steering so enemy swarms spread around obstacles and each other instead of stacking into a line.",
      "Ran obstacles, enemies and both pickups from four inspector-configured spawners on one GameManager object.",
      "Drove score, HUD state, difficulty and the 100-point double-shot unlock from one UIManager loop.",
      "Kept music position across the Menu and HowToPlay scenes through a small static audio holder.",
      "Bundled an A* Pathfinding Project prototype with a 2D grid graph, throttled repathing and waypoint steering.",
    ],
    tags: [
      "Unity",
      "C#",
      "2D",
      "Gameplay systems",
      "A* Pathfinding Project",
      "Rigidbody2D",
    ],
    devlog: true,
    build: {
      url: "https://adrianolvd.itch.io/clumbsy-spaceships",
      label: "Play on itch.io",
    },
    codeIntro:
      "The excerpts cover the systems the playable build actually runs: pointer movement, enemy separation and tag-driven damage. The last note is the A* prototype kept in the repository — a 2D grid graph with throttled repathing and waypoint steering — which the spawned enemy prefab does not use.",
    code: [
      {
        path: "Assets/Scripts/Player/Movement.cs",
        language: "C#",
        label: "Pointer movement",
        note: "Every frame the pointer is projected into world space and blended toward; FixedUpdate clamps the target inside the camera bounds and hands it to Rigidbody2D.MovePosition. The same script also stores the shield, shockwave and double-shot flags that the HUD and weapon read.",
        snippet: `
void Update(){
    UpdateShield();
    Input.simulateMouseWithTouches = true;

    touchPosition = Input.mousePosition;
    touchPosition = Camera.main.ScreenToWorldPoint(touchPosition);
    direction = Vector2.Lerp(transform.position, touchPosition, moveSpeed); // moveSpeed = 0.2
}

private void FixedUpdate(){
    direction.x = Mathf.Clamp(direction.x, screenBounds.x * -1 + objectWidth, screenBounds.x - objectWidth);
    direction.y = Mathf.Clamp(direction.y, screenBounds.y * -1 + objectHeight, screenBounds.y - objectHeight);
    rb.MovePosition(direction);
}
`,
      },
      {
        path: "Assets/Scripts/Enemy/EnemyMove.cs",
        language: "C#",
        label: "Separation steering",
        note: "Each enemy scans a short radius for other enemies and obstacles. Closer neighbours contribute a stronger inverse-distance push; when none are nearby it falls back to chasing the player. The result is a loose swarm rather than a single-file line.",
        snippet: `
var hits = Physics2D.OverlapCircleAll(transform.position, separateRadius);
foreach (var hit in hits){
    if ((hit.GetComponent<EnemyMove>() != null || hit.GetComponent<MoveObstacle>() != null) && hit.transform != transform){
        Vector2 difference = transform.position - hit.transform.position;
        difference = difference.normalized / Mathf.Abs(difference.magnitude); // closer = stronger
        sum += difference;
        count++;
    }
}

if (count > 0){
    sum /= count;
    sum = sum.normalized * separateSpeed;
    transform.position = Vector2.MoveTowards(transform.position, transform.position + (Vector3)sum, separateSpeed * Time.deltaTime);
} else if (target != null){
    transform.position = Vector2.MoveTowards(transform.position, target.position, speed * Time.deltaTime);
}
`,
      },
      {
        path: "Assets/Scripts/Player/Death.cs",
        language: "C#",
        label: "Tag-driven damage",
        note: "The same component is attached to the player and to enemies. The player's branch spends a shield or deactivates the ship; the enemy branch ignores power-ups, awards score for bullets and shockwaves, then explodes.",
        snippet: `
void OnTriggerEnter2D(Collider2D collider2D){
    if (tag.Equals("Player")){
        if (collider2D.tag.Equals("Enemy") || collider2D.tag.Equals("Obstacle") || collider2D.tag.Equals("Bullet")){
            if (GetComponent<Movement>().getShield()){
                Instantiate(explosion, transform.position, transform.rotation);
                GetComponent<Movement>().setShield(false);      // shield absorbs one hit
            } else {
                Instantiate(bigExplosion, transform.position, transform.rotation);
                gameObject.SetActive(false);                    // deactivation = game over
            }
        }
    } else if (!collider2D.tag.Equals("Powerup")) {
        if (collider2D.tag.Equals("ShockWave") || collider2D.tag.Equals("Bullet"))
            gameManager.GetComponent<UIManager>().EnemyKilled(); // +5 score

        Instantiate(bigExplosion, transform.position, transform.rotation);
        Destroy(gameObject);
    }
}
`,
      },
      {
        path: "Assets/Scripts/Enemy/EnemyAI.cs",
        language: "C#",
        label: "A* prototype",
        note: "This alternative controller requests a new path only when the seeker is idle, then pushes the rigidbody toward one waypoint at a time. It remains in the repository as the A* experiment; the spawned Enemy prefab uses EnemyMove.",
        snippet: `
void UpdatePath()
{
    if (seeker.IsDone())
        seeker.StartPath(rb.position, target.position, OnPathComplete);
}

void OnPathComplete(Path p)
{
    if (!p.error) {
        path = p;
        currentWaypoint = 0;
    }
}
`,
      },
    ],
  },
  {
    id: "tower-of-color",
    title: "Tower of Color",
    card: {
      size: "lg",
      status: "personal",
      year: "2023",
      cta: "Case study",
      description:
        "A Unity tower-builder built as a HOMA technical test: pooled tile spawning, a data-driven mission system, and rewards that stay cheap to add.",
      tags: ["Unity", "C#", "Object pooling"],
      meta: ["Personal project", "Technical test"],
      hit: { kind: "button", label: "Open case study: Tower of Color" },
    },
    eyebrow: "Personal / 03 — 2023",
    status: "Personal project",
    year: "2023",
    image: "assets/img/cover-tower-of-color.svg",
    imageAlt:
      "Tower of Color cover art: a stack of glowing isometric blocks",
    imageFocus: "50% 45%",
    gallery: [],
    vats: {
      head: { label: "Unity", chance: 82 },
      torso: { label: "Pooling", chance: 91 },
    },
    lead: "A Unity tower-builder built for a HOMA technical test, with pooled tile spawning, a data-driven mission system and rewards designed to stay cheap to add.",
    facts: [
      ["Role", "Solo developer"],
      ["Type", "Technical test"],
      ["Engine", "Unity"],
      ["Year", "2023"],
    ],
    body: [
      "Tower of Color is a small Unity project built for a HOMA Games technical test. The brief was a tower builder, but the interesting part was everything around the core loop: keeping tile spawning cheap, making missions data-driven, and making new rewards almost free to add.",
      "Tiles are pulled from a pooled TileSpawner singleton with configurable minimum and maximum sizes, then returned when destroyed. Barrel materials use GPU instancing, and non-interactive UI images no longer block raycasts — small changes that keep the frame budget for things players can actually see.",
      "The mission layer uses ScriptableObjects for static data and a runtime Mission class for state, with an EventManager broadcasting mission events. Progress is serialized to PlayerPrefs as JSON. If I revisited it, I would replace that with a dedicated, encrypted save system.",
    ],
    highlights: [
      "Built a pooled tile-spawning system with configurable minimum and maximum pool sizes.",
      "Designed a data-driven mission system using ScriptableObjects, events and step-based state.",
      "Removed UI raycast overhead and enabled GPU instancing for barrel materials.",
    ],
    tags: [
      "Unity",
      "C#",
      "ScriptableObjects",
      "Object pooling",
      "PlayerPrefs",
    ],
    url: "https://github.com/Adriano-Amato/ToC",
    devlog: true,
  },
  {
    id: "medqueue",
    title: "MedQueue",
    card: {
      size: "wide",
      status: "university",
      year: "2020–21",
      cta: "Case study",
      description:
        "A university software engineering project: online booking and queue management for healthcare offices, built in Java.",
      tags: ["Java", "Software engineering", "Team project"],
      meta: ["University of Salerno", "Team project"],
      hit: { kind: "button", label: "Open case study: MedQueue" },
    },
    eyebrow: "University / 01 — 2020–21",
    status: "University project",
    year: "2020–21",
    image: "assets/img/cover-medqueue.svg",
    imageAlt:
      "MedQueue cover art: an appointment card and a queue of dots resolving into check marks",
    imageFocus: "50% 45%",
    gallery: [],
    vats: {
      head: { label: "Java", chance: 68 },
      torso: { label: "Team", chance: 86 },
    },
    lead: "A software engineering project for a healthcare booking and queue-management system: patients reserve a slot online, staff manage the queue.",
    facts: [
      ["Role", "Team project"],
      ["Context", "Software engineering"],
      ["Stack", "Java"],
      ["Year", "2020–21"],
    ],
    body: [
      "MedQueue was built for the Software Engineering course at the University of Salerno. The goal was to reduce crowding in healthcare offices by letting patients book an available slot online, while giving staff a queue-management application.",
      "It was a team project. The repository holds the project documentation, Java source, JavaDoc, SQL and the desktop application, so the analysis and design material sits next to the implementation.",
    ],
    highlights: [
      "Contributed to a Java booking and queue-management application.",
      "Built the project as part of a university team.",
      "Repository includes design documents, JavaDoc, SQL and the desktop app.",
    ],
    tags: [
      "Java",
      "Software engineering",
      "Object-oriented design",
      "Documentation",
    ],
    url: "https://github.com/Adriano-Amato/FRAA",
    devlog: false,
  },
];
