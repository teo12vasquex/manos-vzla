# Piano course (iPhone web app)

Self-contained project inside `piano/`. The rest of this repository is an unrelated live site (Manos VZLA): never change files outside `piano/` for this project. This repository is public: write nothing that identifies the learner.

**Current phase: 1 (plan), waiting for the owner to choose design A or B.** Do not write app code until then. Update this line at every phase change.
Phases: 1 plan · 2 slice (home, player, inputs, lessons 1.1 to 1.3) · 3 modules 1-4 · 4 modules 5-8 and Mis canciones · 5 modules 9-12 · 6 finish. Stop for review after 1, 2 and 3.

Full lesson list, technical plan and design directions: `PLAN.md`. Mockups: `design/`.

## Learner and setup
- Adult, total beginner, 20 min a day, 5 days a week. No cartoons, childish rewards or talking down.
- iPhone only, on the music stand, 60-70 cm away. Landscape to practice, portrait for menus.
- Yamaha PSR-E383: 61 keys, MIDI 36-96, touch-sensitive. **Never mention a pedal**; connect notes with the fingers.
- Name a keyboard button only after reading it in Yamaha's official manual. Confirmed so far: see PLAN.md.

## Copy
- All UI in natural Latin American Spanish with "tú", written in Spanish from the start. Do Re Mi Fa Sol La Si. Letter chords from Module 5.
- Calm teacher: short, concrete, warm. No hype, no emojis, no "próximamente", no dead buttons.

## Teaching rules
- One new idea per lesson: Escucha, Mira, Prueba (right, left, together), Toca, Repasa. End with one thing to practice away from the screen.
- Never lock lessons. Every lesson can be completed by self-check, without the microphone.
- Never say he made a mistake unless detection is confident. "Not sure" stays silent. Do not grade chords.
- The app cannot see his hands: self-checks only. Stop if something hurts.
- Notation arrives in order: names and fingers (M1), note shapes (M2), staff (M3+). Sixteenths only in M11. M9, M10 and M11 can be taken in any order, so none may depend on another.
- Music: public domain or original only, own arrangements. Verify each tune's source.

## Technical rules
- React, TypeScript, Vite, VexFlow. Check current docs before using a library.
- Lessons are data. Staff, sound and lit keys come from the same data.
- Input is a separate layer (microphone, self-check). No Web MIDI on iPhone. Do not build other sources.
- Microphone: ask only when needed, audio never leaves the phone, never listen while the app sounds.
- No accounts, no server. The final web address must be fixed before the learner installs, because progress belongs to it.
- Checks that must fail the build: MIDI 36-96; bars add up (declared pickups excepted); fingers 1-5 and never one finger on two simultaneous notes; stretch within an octave, smaller in M1-4; no concept used before it is taught, detected from the notes.

## Design rules
- Right hand = circle, left hand = square, plus color. Hand position = numbered fingertips on keys, never drawn hands.
- Text read while playing: 18-20 pt or more. Touch targets: 44 pt or more. Respect safe areas.
- Motion only to teach; respect reduced motion.
- Avoid: gradients, glow, glass, cream with serif and terracotta, card grids, boxed-and-shadowed everything, small caps eyebrows, confetti, streaks, badges, fake stats. No Yamaha logo.

## Before each stop
Screenshots at 667x375, 852x393 and 956x440, both orientations. Walk every lesson, including with the microphone denied. Run the checks. Reread the Spanish. Say plainly what could not be tested without the real iPhone or piano.
