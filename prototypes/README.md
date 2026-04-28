# Color Mix Prototypes

6 micro-prototypes. Each loop: action → visible result → clear goal → want to repeat?  
**Play 30 seconds → answer honestly: "do I want more?"**

Open `index.html` in this folder to launch all prototypes from one screen.

---

## 01 Tap-Mix
**Action:** click a node, then click an adjacent node — they mix.  
**Loop:** tap → colors merge → new base spawns → goal changes on hit.  
**Tests:** is graph adjacency a satisfying constraint, or does it feel random?  
**Added:** Web Audio sounds · 30-second scored session · pulsing selected node

---

## 02 Drag-Merge
**Action:** drag one floating circle onto another to merge them.  
**Loop:** drag → circles merge → new base circle spawns → hit goal → score.  
**Tests:** does free-form dragging feel better than adjacency rules?  
**Added:** Web Audio sounds · soft-body physics & momentum on release · 30-second session

---

## 03 Pour
**Action:** click a flask, then another — top layer pours and mixes.  
**Loop:** click → pour animation → layers mix → target color appears → score.  
**Tests:** does the stacking/layering add depth or confusion?  
**Added:** Web Audio descending pour sound · stream arc animation · capacity dot indicators · 30-second session

---

## 04 Drop-Catch
**Action:** click a column to catch the falling color ball into that slot.  
**Loop:** ball falls → caught → neighbours auto-mix → hit goal → score.  
**Tests:** does time pressure (falling) add excitement or stress?  
**Added:** Web Audio sounds · speed multiplier every 3 goals (×1 → ×3) · speed badge · game over screen with stats

---

## 05 Absorb
**Action:** click a neighbour of the active node — it absorbs that node's color.  
**Loop:** click → active node mixes → absorbed node refreshes → hit goal → score.  
**Tests:** does the single "active" node give better focus than two-click selection?  
**Added:** Web Audio sounds · move counter · hint fades after first successful move · pentagon graph (5 outer nodes)

---

## 06 Sequence *(new)*
**Action:** pick 3 base colors in order from a palette, then press MIX.  
**Loop:** choose order → watch cascade animation → result revealed → hit/miss → try again.  
**Formula:** `(color1 + color2) → intermediate`, `intermediate + color3 → final`  
**Tests:** is *planning a sequence* interesting, vs *reacting* in the other prototypes?  
**The question it answers:** do players want to think ahead, or do they prefer instant feedback loops?
