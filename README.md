# Achilles · Anatomica

**[Open the live demo ↗](https://tretaynmu-art.github.io/achilles/)** · [Portfolio](https://tretaynmu-art.github.io/)

[![Rotate the 3D ankle model](https://tretaynmu-art.github.io/achilles.gif)](https://tretaynmu-art.github.io/achilles/)


An interactive ankle anatomy atlas built with TypeScript, React and Three.js. Explore how the ligaments sit around the bones, then inspect the same region in cross section.

<p align="center"><img width="23%" alt="Bone" src="bone.webp"> <img width="23%" alt="Ligament" src="ligament.webp"> <img width="23%" alt="Muscle" src="muscle.webp"> <img width="23%" alt="Vessel" src="vessel.webp"> </p>

**Bone · Ligament · Muscle · Blood vessels**  
Layer renders from the atlas. [Model and image credits](SOURCES.md) include Z-Anatomy and BodyParts3D. Layer renders are shared under CC BY-SA 4.0.

### Run the v6 source snapshot

Download and extract [achilles-1.zip](achilles-1.zip). In the directory containing package.json, use Node.js 24 and run

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The interface is in Russian. Run `npm test` for the project tests.

### Inside the viewer

[Section contours](section.ts) follow triangle intersections with the cutting plane. [Contact geometry](contact.ts) calculates attachment footprints. Both files are mirrored here for browsing. The archive includes the full source, lockfile, tests and a GLB model with 130 mesh objects.

Educational visualization only. The anatomy and tissue thickness are illustrative.
