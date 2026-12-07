---
title: Computer Anatomy · Interactive Lab
slug: computer-anatomy
lang: en
summary: Laptops and desktops as rotatable, zoomable 3D models: explode the whole machine, work module by module or part by part, with specs, purpose and handling notes for every component.
stack: [Vue 3, TypeScript, Three.js, WebGL]
role: Solo build — design and implementation
period: 2026.12
status: completed
cover: /assets/covers/computer-anatomy.jpg
coverTitle: COMPUTER ANATOMY
coverSubtitle: Take a computer apart
coverNote: Laptop / desktop · 33 parts · three levels of disassembly
coverFit: bleed
order: 9
---

## Why put a PC case in the browser

Computer architecture is easy to memorise and hard to understand. Everyone can name the CPU, memory, board and power supply — but ask where the graphics card plugs in, or how heat leaves a laptop, and the answers get vague. The reason is simple: **our mental image of a machine is flat, while the relationships between its parts are spatial**.

This page is not a labelled diagram. It is a workbench you can touch: assemble the machine, then open it up layer by layer.

## Two forms, two logics

A desktop and a laptop are not the same thing in two sizes.

- **Desktops** are built around independent modules. Board, graphics card, memory, drives and PSU use standard interfaces, so the order of work is flexible and nearly everything can be upgraded on its own.
- **Laptops** are an exercise in compression. CPU and memory are often soldered down, while the cooling module, battery and display cables compete for the same millimetres. Disassembly order becomes a constraint: battery first, then keyboard and display, board last.

Each device therefore has its own part list, mounting positions and explode paths — desktop parts are not simply shrunk into a laptop shell. Together they cover 33 components.

## Three levels of detail

1. **Whole machine.** Explode all sends every part along its mounting path; assemble all reverses it. A spacing slider changes how far parts travel, which makes overlapping relationships easier to read.
2. **Module.** Select a group — compute, storage, cooling, power — then explode or reassemble just that group while everything else stays put. This reveals the connections inside one subsystem.
3. **Single part.** Click any part in the diagram or in the list, then detach or reattach it from the inspector. A dashed guide keeps the assembly path visible.

## More than a one-line definition

Every part carries three kinds of information: **common specs** for identification and selection, **what it does** in the machine, and a **handling note** for real-world work. Memory notes the A2/B2 slots needed for dual channel; the laptop battery notes that the ribbon is always the first thing to disconnect and that swollen packs must be retired.

The text is deliberately specific. Understanding a machine is not remembering that "RAM is temporary storage" — it is knowing where it sits, what it talks to and what breaks when it is installed wrong.

## Implementation trade-offs

The 3D scene is generated procedurally with Three.js — there are no external model files. Boards, chips, heatsinks, fans and cables are assembled from primitive geometry and colour-coded by subsystem. This keeps the "spin it around" depth without pulling in tens of megabytes of glTF assets.

- **Geometry is built in code.** Each part maps to a group of meshes: a tower cooler has fins, heat pipes and a side fan, the graphics card has twin fans and a vent grille, the keyboard generates its key matrix from its dimensions, the case combines solid panels, glass side panels and feet, and the laptop base is an open tray.
- **Material quality comes from environment reflections.** A procedural environment map supplies highlights and reflections, so metal, plastic and glass read differently as the view rotates. Screen content is a Canvas-drawn desktop UI texture, and fan rotors keep spinning.
- **Disassembly is interpolation.** Every part stores an assembled and an exploded coordinate; the animation eases between them over time. A dashed guide remains visible after detachment, so the path back to the mounting position never disappears.
- **Ground and framing follow the model.** The floor always sits just below the lowest part, so the machine stays "on the desk" while exploding. The camera pulls in when assembled and back when exploded, and pulls back further on narrow screens so nothing is cropped.
- **Labels avoid each other.** When part names overlap after an explosion, the selected part and the labels nearest the camera win and the rest fade out.
- **Loaded on demand.** Three.js and the model code are bundled into a separate chunk that is only fetched on this project page, leaving the first paint untouched.
- **Idle guided tour.** After a period of inactivity the scene highlights parts in sequence and rotates slowly; any pointer input returns control immediately.

The trade-off is that mobile users need a drag gesture to change the viewing angle. To compensate, the parts list and inspector stay tappable on narrow screens and never depend on 3D picking.

## Getting started

Open the project page — the lab sits right below the project facts. Drag to rotate, scroll to zoom, and click a part for details. Keyboard shortcuts: `1` / `2` switch device, `E` explodes, `A` reassembles, `V` resets the view, `Esc` clears the selection. The lab itself uses a light workbench palette; the rest of the page still supports light and dark themes.
