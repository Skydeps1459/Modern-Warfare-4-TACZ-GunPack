export const RELEASE_TRANSLATIONS_EN = {
  "v1.14.0-Release": {
    name: "Modern Warfare 4 1.14.0-Release",
    body: `# Modern Warfare 4 1.14.0-Release

> The 2035 all-rounder is ready — no more blaming the gun if you lose a gunfight now.
> Author's side note: This rifle was added purely to satisfy the speed-bump authors; practical combat value is minimal.

## New Content

Added the M15 MOD 0 assault rifle

- 30-round standard magazine with 45 / 60-round extended magazines; supports full-auto and semi-auto fire
- Chambered in 7.62x51mm at 700 RPM with dedicated brass casing ejection visuals
- Supports optics, foregrips, muzzle devices, extended magazines, and lasers; front and rear iron sights fold automatically when an optic is mounted
- Includes full tactical/empty reloads, extended reloads, inspect, fire-mode selector switch, 3-stage randomized melee animations with dedicated audio, and PBR shader textures

## Bug Fixes

- **Extra spare magazine on inspect**: Some weapons showed an extra static spare magazine on the receiver during inspect animations. All weapons now inspect cleanly without stray magazines.

## Installation

> **⚠️ Important: Requires TACZ: Arcana 1.4.0 or higher**

Place \`Modern Warfare 4-1.14.0-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.14.0-Release\`
- ZIP: \`Modern Warfare 4-1.14.0-Release.zip\`
- File size: \`109956393\`
- SHA-256: \`992CE3363AD34143757DDB1AB541409EC4FACE5D413B771407002BC00700AAE8\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern Warfare 4-1.14.0-Release.zip\``
  },
  "v1.13.0-Release": {
    name: "Modern Warfare 4 1.13.0-Release",
    body: `# Modern Warfare 4 1.13.0-Release

> M4A1 reincarnated, its spirit lives on.

## New Content

Added the URGI assault rifle

- 30-round standard magazine with 40 / 50 / 60-round extended magazines; supports full-auto and semi-auto fire
- Chambered in 5.56x45mm at 750 RPM
- Equipped with a factory tactical stock by default; supports interchangeable optics, stocks, foregrips, muzzles, extended magazines, and lasers

## Other Changes

- M4A1 has been removed from the gun pack; existing M4A1 items in saves will no longer appear

## Bug Fixes

- Fixed an issue where the URGI could fire mid-reload; firing is now blocked until the reload animation completes

## Installation

> **⚠️ Important: Requires TACZ: Arcana 1.4.0 or higher**

Place \`Modern Warfare 4-1.13.0-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.13.0-Release\`
- ZIP: \`Modern Warfare 4-1.13.0-Release.zip\`
- File size: \`86812599\`
- SHA-256: \`D58A340892F73A604CC973AF873ACAF3CAD244D3AD1F91B6957284D750AAD7F1\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern Warfare 4-1.13.0-Release.zip\``
  },
  "v1.12.0-Release": {
    name: "Modern Warfare 4 1.12.0-Release",
    body: `# Modern Warfare 4 1.12.0-Release

> Yes folks, we somehow got N more bugs.

## New Content

Added the HK G28 designated marksman rifle

- 10-round standard magazine with 20 / 30-round extended magazines; semi-automatic fire
- Chambered in 7.62x51mm; craftable at the Gunsmith Table
- Categorized as a Marksman Rifle with full inspect, reload, extended inspect, and 3-stage randomized bayonet melee animations
- Level 2 extended empty reload features a second-magazine insertion animation, with dedicated firing and reload audio
- Equipped with a factory tactical stock by default; stocks can be swapped freely at the Gunsmith Table

## Bug Fixes

- **G28 animation fallback**: Fixed G28 reverting to default base animations in certain environments; all animations now play properly
- **G28 extended animation mismatch**: Fixed extended reload/inspect animations playing without an extended magazine installed; animations now match the equipped magazine tier
- **G28 inspect ammo visibility**: Fixed rounds still appearing inside an empty magazine when only one round remained in the chamber during inspect
- **G28 level 2 extended tactical reload**: Fixed a second magazine appearing during non-empty tactical reloads; the second magazine now appears only on empty reloads
- **G28 reload timing**: Fixed reload cooldown lingering after the reload animation finished; you can now reload or fire immediately as the animation wraps up
- **G28 HUD ammo delay**: Fixed the HUD ammo counter updating late after magazine insertion; ammo count now updates right when the magazine locks in
- **G28 special ammo magazine missing**: Fixed the entire magazine disappearing when armor-piercing, hollow-point, or incendiary ammo was loaded
- **G28 special ammo reload animation**: Fixed special ammo reloads and inspects playing standard-magazine animations; they now match level 2 extended magazine animations

## Other Changes

- Updated G28 firing audio to a crisper sound source
- Fine-tuned G28 holding pose so both hand anchors fit the receiver more naturally

## Installation

> **⚠️ Important: Requires TACZ: Arcana 1.4.0 or higher**

Place \`Modern Warfare 4-1.12.0-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.12.0-Release\`
- ZIP: \`Modern Warfare 4-1.12.0-Release.zip\`
- File size: \`85446366\`
- SHA-256: \`60DB9C3730FC091653EAB47AF16F78A8DEDDE1C16AC69561970C61BB845E849B\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern Warfare 4-1.12.0-Release.zip\``
  },
  "v1.11.0-Release": {
    name: "Modern Warfare 4 1.11.0-Release",
    body: `# Modern Warfare 4 1.11.0-Release

> This update focuses on TACZ 1.2.0 compatibility and officially introduces randomized melee animations. Older weapons in the pack will also be updated for newer pack features in the future.

## New Content

Added the AK-74M assault rifle

- 30-round standard magazine with 40 / 50 / 60-round extended magazines; 650 RPM; full-auto and semi-auto fire
- Uses new 5.45x39mm ammunition, craftable at the Gunsmith Table
- Features a dedicated state machine, fire-selector switch animations, and 2-stage randomized buttstock melee animations
- Includes full inspect, reload, extended inspect animations, and dedicated unsuppressed/suppressed firing audio
- Equipped with a factory stock by default; stocks can be swapped freely at the Gunsmith Table

## Bug Fixes

- **AK-74M load failure**: Fixed AK-74M failing to load in certain environments and breaking the pack; it now loads and works normally
- **Minecraft 1.21.1 compatibility**: Fixed the gun pack failing to work on Minecraft 1.21.1 NeoForge; both 1.20.1 and 1.21.1 are now supported
- **1.21.1 Gunsmith Table recipes**: Fixed all Gunsmith Table crafting recipes failing on 1.21.1; ammo and weapon recipes now craft properly
- **AK-74M default stock**: Fixed AK-74M forcing a tactical stock out of the box; it now displays the factory stock by default
- **MK23 reload timing**: Fixed reload cooldown persisting after the MK23 reload animation finished; reload timing now matches the animation
- **SCAR-H drum magazine attachment**: Removed incompatible drum and extended magazine options on SCAR-H that caused visual glitches
- **HK437 sight display**: Cleaned up leftover invalid display meshes on the HK437 optic tag to prevent rendering artifacts

## Other Changes

- Updated AK-74M suppressed firing audio to a crisper sound source
- Updated the AK-74M inventory slot icon
- Increased AK-74M iron-sight zoom magnification for a closer ADS view without optics
- Adjusted release policy: hotfix release threshold raised from 3 to 6 independent fixes

## Installation

Place \`Modern Warfare 4-1.11.0-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.11.0-Release\`
- ZIP: \`Modern Warfare 4-1.11.0-Release.zip\`
- File size: \`83633421\`
- SHA-256: \`8C55A69D41B1A95812A829C5328290CC5E551C6F859B001ADFF2B75434F8EFD9\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern Warfare 4-1.11.0-Release.zip\``
  },
  "v1.10.4-Release": {
    name: "Modern Warfare 4 1.10.4-Release",
    body: `# Modern Warfare 4 1.10.4-Release

## Bug Fixes

- **HK437 foregrip mount**: Fixed incorrect foregrip attachment height; calibrated to the proper rail position
- **HK437 melee animations & audio**: Fixed melee animations playing in a fixed order with mismatched sound references; all 3 stages now play randomly with their bound animation audio
- **HK437 hit feedback**: Unified normal hit and kill confirmation sounds with the rest of the arsenal

## Other Changes

- Synced changelog and website records to 1.10.4-Release

## Installation

Place \`Modern Warfare 4-1.10.4-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.10.4-Release\`
- ZIP: \`Modern Warfare 4-1.10.4-Release.zip\`
- File size: \`83027892\`
- SHA-256: \`C96D0E86AC1F9D211BC4B565A915D4A5AB5E91B9B145095002BFB2352AA8A37A\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern Warfare 4-1.10.4-Release.zip\``
  },
  "v1.10.3-Release": {
    name: "Modern Warfare 4 1.10.3-Release",
    body: `# Modern Warfare 4 1.10.3-Release

## Bug Fixes

- **HK437 optic display model**: Removed two stray optic meshes that still appeared when no optic was equipped
- **HK437 foregrip camera**: Fixed the foregrip customization view offset so the camera centers on the actual grip area
- **HK437 barrel visibility**: Fixed the barrel hiding when a foregrip was attached; the barrel is now bound to the barrel node and always stays visible
- **HK437 default handguard**: Fixed the default handguard hiding when attachments were mounted; it now remains visible

## Other Changes

- Synced changelog and website records to 1.10.3-Release

## Installation

Place \`Modern Warfare 4-1.10.3-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.10.3-Release\`
- ZIP: \`Modern Warfare 4-1.10.3-Release.zip\`
- File size: \`82950161\`
- SHA-256: \`E344EAA008C6B4FC729265A50D00FD148B4333913117EFD6345AF51506F4CF4C\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern Warfare 4-1.10.3-Release.zip\``
  },
  "v1.10.2-Release": {
    name: "Modern Warfare 4 1.10.2-Release",
    body: `# Modern Warfare 4 1.10.2-Release

## Bug Fixes

- **HK437 empty optic display**: Fixed the optic display model remaining visible when no optic was equipped
- **HK437 empty weapon draw**: Fixed the bolt failing to stay locked back when switching weapons on an empty magazine
- **HK437 foregrip camera**: Calibrated the foregrip customization camera position
- **HK437 barrel visibility**: Fixed the barrel hiding incorrectly when equipping a foregrip; only the default handguard now hides while keeping the barrel visible

## Other Changes

- Synced changelog and website records to 1.10.2-Release

## Installation

Place \`Modern Warfare 4-1.10.2-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.10.2-Release\`
- ZIP: \`Modern Warfare 4-1.10.2-Release.zip\`
- File size: \`83282573\`
- SHA-256: \`19A4C8ED2B6F2BA3A22FC3807CDEDFC947A6CE0FA847ED715E0B75E452BE8C70\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern Warfare 4-1.10.2-Release.zip\``
  },
  "v1.10.1-Release": {
    name: "Modern Warfare 4 1.10.1-Release",
    body: `# Modern Warfare 4 1.10.1-Release

## Bug Fixes

- **HK437 fire-selector audio**: Fixed default TACZ selector audio layering over the pack's custom selector sound
- **HK437 draw animation**: Fixed missing draw animation when switching weapons on an empty magazine; both empty and non-empty draws now play fully
- **HK437 third-person attachments**: Fixed drum and extended magazines displaying incorrectly in third-person view; they now follow actual attachment state

## Other Changes

- Synced HK437 changelog and website records to 1.10.1-Release

## Installation

Place \`Modern Warfare 4-1.10.1-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.10.1-Release\`
- ZIP: \`Modern Warfare 4-1.10.1-Release.zip\`
- File size: \`83281438\`
- SHA-256: \`C62C7EBA2BB0CC2B35524AF45B3784A7C7D56388E9602029E60110F695DE08B0\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern Warfare 4-1.10.1-Release.zip\``
  },
  "v1.10.0-Release": {
    name: "Modern Warfare 4 1.10.0-Release",
    body: `# Modern Warfare 4 1.10.0-Release

> A major update after days of working with mesh models for the first time — finally got a playable build out! Please report any bugs and I will fix them one by one.

## New Content

Added the HK437 assault rifle

- 30-round standard magazine with 45-round and 60-round extended magazines; 703 RPM
- Features a dedicated state machine, unsuppressed/suppressed firing audio, and full inspect & reload animations
- Imported 113 audio files and wired them to the updated animation timeline

## Bug Fixes

- **HK437 spare magazine**: Fixed missing or glitched spare magazine during normal tactical reloads
- **HK437 fire-selector state**: Added missing semi-auto and full-auto states and transition animations
- **HK437 selector arms & camera**: Added missing arm and camera animations during fire-mode switching
- **HK437 extended magazine state**: Fixed extended magazines reverting to the standard magazine when switching fire modes
- **HK437 grip compatibility**: Fixed the default barrel remaining visible when mounting a grip; it now hides along with the default handguard
- **HK437 empty inspect**: Fixed bullets still showing inside extended magazines when inspecting at zero rounds
- **HK437 bolt catch**: Fixed the charging handle failing to stay locked back on an empty magazine
- **MRAD draw audio**: Fixed overlapping draw sounds when switching to the MRAD
- **MK23 viewmodel camera**: Raised the overly low MK23 holding camera to a normal height

## Other Changes

- Disabled the HK437 level 1 extended magazine attachment
- Unified HK437 right-hand absolute pose animations onto the idle pose baseline
- Separated unsuppressed and suppressed firing audio for the HK437

## Installation

Place \`Modern Warfare 4-1.10.0-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.10.0-Release\`
- ZIP: \`Modern Warfare 4-1.10.0-Release.zip\`
- File size: \`83272519\`
- SHA-256: \`295526A2E36A93FEE130AA29680E54CC077EF0835E093F0E26A1A55768AF5863\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern Warfare 4-1.10.0-Release.zip\``
  },
  "v1.8.2-Release": {
    name: "Modern Warfare 4 1.8.2-Release",
    body: `# Modern Warfare 4 1.8.2-Release

## Bug Fixes

- **MCX animation parse error**: Fixed out-of-order keyframes in MCX animations that violated GeckoLib requirements and caused all in-game text to turn into white boxes

## Other Changes

- Added animation keyframe ordering checks to the download verification script

## Installation

Place \`Modern.Warfare.4-1.8.2-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.8.2-Release\`
- ZIP: \`Modern.Warfare.4-1.8.2-Release.zip\`
- File size: \`26227354\` bytes
- SHA-256: \`7CCB54500A7E1E4579FEB9B9784019E2E5E0381C6596CD04B2FED9B46DE0CCE6\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern.Warfare.4-1.8.2-Release.zip\`
- Web accelerated download: <https://skydeps1459.github.io/Modern-Warfare-4-TACZ-GunPack/>`
  },
  "v1.8.1-Release": {
    name: "Modern Warfare 4 1.8.1-Release",
    body: `# Modern Warfare 4 1.8.1-Release

## Bug Fixes

- **MCX animation load error**: Verified all animation files in the pack are intact; errors were caused by corrupted downloads or extraction — re-downloading this release resolves it

## Other Changes

- Added a download verification script and troubleshooting guide to verify pack integrity in a single command
- Investigation note: TACZ does not depend on GeckoLib; GeckoLib animation errors in logs come from other mods

## Installation

Place \`Modern.Warfare.4-1.8.1-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.8.1-Release\`
- ZIP: \`Modern.Warfare.4-1.8.1-Release.zip\`
- File size: \`26227920\` bytes
- SHA-256: \`4A2A142B3096144EDB09F8D4199F8610137892E865FC47F39CD7F8C3C7A62E69\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern.Warfare.4-1.8.1-Release.zip\`
- Web accelerated download: <https://skydeps1459.github.io/Modern-Warfare-4-TACZ-GunPack/>`
  },
  "v1.8.0-Release": {
    name: "Modern Warfare 4 1.8.0-Release",
    body: `# Modern Warfare 4 1.8.0-Release

## New Content

- Added the MCX SPEAR LT assault rifle
- Updated the MCX SPEAR LT inventory icon

## Bug Fixes

- **MK23 optic compatibility**: Restricted MK23 optics to pistol red-dot sights only (removed sniper scopes and rifle red dots)
- **MRAD holster audio**: Fixed missing holster sound effect
- **MCX spare magazine animation**: Fixed spare magazine spinning in place during reload; restored draw, insert, and return motions
- **MCX firing arms**: Fixed arms jittering independently when firing; arms now recoil in sync with the receiver
- **MCX viewmodel**: Moved holding and ADS view closer and centered the weapon

## Other Changes

- Contains only the bug fixes and new content listed above, with no other gameplay changes

## Installation

Place \`Modern.Warfare.4-1.8.0-Release.zip\` into \`.minecraft/tacz/\` without extracting it.
Fully exit the game before updating an already loaded gun pack.

## Verification

- Gun pack version: \`1.8.0-Release\`
- ZIP: \`Modern.Warfare.4-1.8.0-Release.zip\`
- File size: \`26229060\` bytes
- SHA-256: \`AB53282FD70EDE2D2E3CA8A44556B020D2DA94636AC5584C697A6AB976E6B831\`
- Pre-release checks: namespace, animation/sound references, archive contents, deployment copy hash

## Downloads

- GitHub Release asset: \`Modern.Warfare.4-1.8.0-Release.zip\`
- Web accelerated download: <https://skydeps1459.github.io/Modern-Warfare-4-TACZ-GunPack/>`
  },
  "website-v1.0.0": {
    name: "Website v1.0.0 — Recent Updates & Full Changelog",
    body: `## What's New

- Added "Updates & Changelog" to the homepage, displaying the 3 most recent GitHub Releases by default.
- Added a dedicated full changelog page showing release notes, bug fixes, asset sizes, and download links.
- Automatically rebuilds GitHub Pages when a GitHub Release is created, edited, or deleted.
- Continues supporting accelerated downloads alongside direct GitHub links.
- Website releases do not override the gun pack download target; the main download still points to \`v1.8.0-Release\`.

## Notes

This is a website release and does not change the gun pack version or \`1.8.0-Release\` in \`gunpack_info.json\`.`
  }
};
