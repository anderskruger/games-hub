# From Peasant to Knight — Full Choice Tree

Legend: `→` goes to scene · `💀` can kill you · `🎲` random roll · `🎁` item gained · `💰` gold · `❤️` heal · `💔` damage · `⭐` reputation · `🔓` unlocks option later

---

## 🏠 CH. I — village_dawn · The Dying Messenger
A royal messenger collapses in your village with an urgent letter for the queen's army.

```
├── A) Take the letter and vow to deliver it
│       → 🎁 Royal Missive, 🎁 Belt Knife (dagger), ⭐+2 → forest_road
│
├── B) Call the elder — he should handle this
│       → 🎁 Royal Missive, 💰+8, ⭐+1 → forest_road
│
├── C) Check his coin purse first, then take the letter
│       → 🎁 Royal Missive, 💰+6, ⭐-1 → forest_road
│
└── D) This is not your problem — return to your chores
        → 🎁 Royal Missive, 🎁 Hunting Knife (dagger) → forest_road
```

---

## 🌲 CH. II — forest_road · Into Darkwood
A grey wolf blocks the path.

```
├── A) Offer food calmly (🎲 45% + 15% if dagger)
│       ✔ Wolf tamed → 🎁 Wolf Companion "Grey" 🔓 (huge help later!)
│       ✘ Bitten → 💔-2 HP
│       → old_bridge
│
├── B) Fight it (🎲 30% + 35% if dagger)
│       ✔ Kill wolf → 🎁 Wolf Pelt (sellable for 10💰)
│       ✘ Badly mauled → 💔-4 HP 💀 (dies if HP ≤ 0)
│       → old_bridge (or DEATH)
│
├── C) Run back — find another path
│       → 💰+5, 🎁 Healing Potion (always succeeds) → old_bridge
│
└── D) Throw a stick to distract it
        → Always works, no bonus, no penalty → old_bridge
```

---

## 🌉 CH. III — old_bridge · The Troll's Toll
A troll demands 5 gold, a riddle, or a fight.

```
├── A) Pay the 5 gold toll
│       ✔ Have gold → 💰-5 → merchant_road
│       ✘ No gold → 💔-3 HP → merchant_road
│
├── B) Challenge to a riddle contest (🎲 50%)
│       ✔ You win → 💰+8 → merchant_road
│       ✘ You lose → 💔-2 HP → merchant_road
│
├── C) Use the wolf to scare it
│       ✔ Have Wolf → 💰+12, troll flees → merchant_road
│       ✘ No Wolf → Troll hits you 💔-3 HP → merchant_road
│
└── D) Fight the troll outright (🎲 20% + 25% dagger + 30% wolf)
        ✔ Victory → ⭐+2 → merchant_road
        ✘ Defeat → 💔-5 HP 💀 → merchant_road or DEATH
```

---

## 🛒 CH. IV — merchant_road · The Wandering Merchant
Aldran the trader needs help with his wagon wheel.

```
├── A) Help him fix the wheel
│       → ⭐+1, half-price goods: 🎁 Steel Dagger OR 🎁 Healing Potion
│       → mountain_path
│
├── B) Sell the wolf pelt (if you have one)
│       ✔ Have pelt → 💰+10 → mountain_path
│       ✘ No pelt → Nothing → mountain_path
│
├── C) Buy a dagger (8💰) or potion (4💰)
│       → 🎁 Item, 💰- → mountain_path
│
└── D) Rob him at knifepoint (🎲 40% + 20% dagger)
        ✔ → 💰+15, 🎁 Dagger, 🎁 Potion, ⭐-3
        ✘ → 💔-2 HP, nothing
        → mountain_path
```

---

## ⛰️ CH. V — mountain_path · The Greypeak Pass
A brown bear blocks the cave path.

```
├── A) Scare the bear / Let Grey challenge it
│       ✔ Have Wolf → 🎁 Bear Tooth, 💰+5, always works → dark_ruins
│       ✘ No Wolf → 🎲 55% scare, else 💔-3 HP → dark_ruins
│
├── B) Fight the bear (🎲 20% + 30% dagger + 35% wolf)
│       ✔ → 🎁 Bear Claw Necklace, ⭐+2
│       ✘ → 💔-4 HP 💀
│       → dark_ruins or DEATH
│
├── C) Find the alternate trail
│       → 💔-1 HP (frostbite) → dark_ruins
│
└── D) Drink a healing potion first
        ✔ Have potion → ❤️+4 HP, safe passage → dark_ruins
        ✘ No potion → Loops back to mountain_path
```

---

## 🏛️ CH. VI — dark_ruins · The Ruins of Valdorn Keep
An altar holds an amulet and a stone chest.

```
├── A) Take the glowing amulet
│       → 🎁 Amulet of Valdorn 🔓 (visions help expose Malvorn)
│       → city_gates
│
├── B) Open the stone chest
│       → 🎁 Evidence Scroll 🔓 (Malvorn's signed conspiracy contract)
│       → city_gates
│
├── C) Study inscriptions first, then take both
│       → 🎁 Amulet + 🎁 Evidence Scroll, ⭐+2 → city_gates
│
└── D) Disturb nothing — leave
        → ⭐+1, no items → city_gates
```

---

## 🏰 CH. VII — city_gates · The City of Aldwick
Guards demand your name.

```
├── A) Give real name: <YourName>
│       → ⭐+1, name in ledger 🔓 → city_market
│
├── B) Give fake name: <YourFakeName>
│       → Anonymous 🔓 → city_market
│
├── C) Bribe the guard (6💰)
│       ✔ Have gold → 💰-6, no questions → city_market
│       ✘ No gold → Back in queue → city_market
│
└── D) Sneak in with merchant carts (🎲 55%)
        ✔ → Flag: sneaked_in 🔓
        ✘ → 💔-1 HP, 💰-1
        → city_market
```

---

## 🥖 CH. VIII — city_market · Aldwick Market
Supplies and intel.

```
├── A) Buy leather armor (8💰)
│       ✔ Have gold → 🎁 Leather Armor, +2 max HP → tavern
│
├── B) Ask about Malvorn's movements
│       → Learn secret passage info 🔓, ⭐+1 → tavern
│
├── C) Sell items (pelts, trophies)
│       → 💰+ (varies by items) → tavern
│
└── D) Find the thieves' guild contact
        → Meet Vesper 🔓 (alternate castle entrance) → tavern
```

---

## 🍺 CH. IX — tavern · The Broken Shield
Gather intelligence from shady patrons.

```
├── A) Talk to the suspicious man (Dort)
│       → 💰-3, Secret Passage map 🔓 → army_camp
│
├── B) Question the "drunk" (agent Sable)
│       → 🎁 Agent's Report, ⭐+2 → army_camp
│
├── C) Ask Mira about castle layout
│       → Learn guard rotation 🔓, ⭐+1 → army_camp
│
└── D) Rest and heal
        ✔ Have potion → ❤️+5 HP (consumes potion)
        ✘ No potion → ❤️+2 HP
        → army_camp
```

---

## ⚔️ CH. X — army_camp · Commander Aldric's Camp
Deliver the message.

```
├── A) Deliver & offer to keep helping
│       → 🎁 Army Token, ⭐+3, flag: joined_army → village_siege
│
├── B) Deliver & join a squad
│       → 🎁 Soldier's Armor (+2 max HP), Army Token → village_siege
│
├── C) Deliver & request armed escort
│       → 6 soldiers follow you 🔓, ⭐+1 → village_siege
│
└── D) Ask about reward before committing
        → 💰+20, ⭐-1 → village_siege
```

---

## 🔥 CH. XI — village_siege · The Village of Bren
Malvorn's troops hold 40 hostages.

```
├── A) Rally villagers and fight (🎲 45% + army + armor + wolf bonuses)
│       ✔ → ⭐+3, all freed
│       ✘ → 💔-3 HP
│       → castle_gates
│
├── B) Create a diversion, sneak hostages out (🎲 60% + amulet/sneak)
│       ✔ → ⭐+2, most saved
│       ✘ → 💔-2 HP, partial success
│       → castle_gates
│
├── C) Negotiate with the commander (🎲 35% + rep/evidence bonus)
│       ✔ → 🎁 Defector's Letter, ⭐+3
│       ✘ → 💔-2 HP
│       → castle_gates
│
└── D) Leave Bren — skip the fight
        → ⭐-2, guilt but intact → castle_gates
```

---

## 🏯 CH. XII — castle_gates · Malvorn's Keep
Forty guards. One chance.

```
├── A) Use the servants' passage
│       ✔ Know passage (from Dort/Mira) → enters cleanly → throne_room
│       ✘ No knowledge → 💔-3 HP → throne_room
│
├── B) Bluff as a visiting noble (🎲 40% + rep bonus)
│       ✔ → enters → throne_room
│       ✘ → 💔-2 HP → castle_gates_b (second try)
│
├── C) Scale the wall at night (🎲 50% + wolf bonus)
│       ✔ → throne_room
│       ✘ → 💔-3 HP → castle_gates_b
│
└── D) Storm the gate with escort
        ✔ Have escort/army → ⭐+2 → throne_room
        ✘ No backup → 💔-5 HP 💀 → throne_room or DEATH
```

### ↪️ castle_gates_b · Second Approach (if first attempt failed)

```
├── A) Search methodically for servants' passage → always works → throne_room
├── B) Steal a garrison uniform (🎲 60%) → success or 💔-2 HP retry
├── C) Send the wolf as distraction → works if Wolf, else retry
└── D) Wait 3 days for army assault → always works → throne_room
```

---

## 👑 CH. XIII — throne_room · Lord Malvorn
The final confrontation.

```
├── A) Challenge him to single combat (🎲 35% + dagger + armor + wolf)
│       ✔ → 🏆 MALVORN DEFEATED → victory
│       ✘ → 💔-5 HP 💀 → throne_room_b or DEATH
│
├── B) Expose conspiracy with evidence
│       ✔ Have Evidence or Amulet → guards defect → 🏆 victory
│       ✘ No proof → Malvorn calls guards → throne_room_b
│
├── C) Appeal to his conscience (🎲 25% + rep/evidence/agent bonuses)
│       ✔ High rep → He breaks down → 🏆 victory
│       ✘ → 💔-3 HP 💀 → throne_room_b or DEATH
│
└── D) Unleash the wolf and charge together
        ✔ Have Wolf → 🏆 victory
        ✘ No Wolf → 💔-3 HP 💀 → throne_room_b or DEATH
```

### ↪️ throne_room_b · Last Stand (wounded, surrounded)

```
├── A) Refuse and fight your way out (🎲 40% + items)
│       ✔ → 🏆 victory
│       ✘ → 💀 DEATH
│
├── B) Use everything: evidence + amulet + words
│       → Always wins → 🏆 victory
│
├── C) Stall for time
│       ✔ If army is coming → 🏆 victory
│       ✘ No army → 💔-3 HP 💀 → DEATH
│
└── D) Accept Malvorn's offer (betray the queen)
        → 💀 WORST ENDING (you become a disgraced lord)
```

---

## 🎖️ EPILOGUE — victory · A Knight of Valdoria
The queen knights you. Four flavor choices, all lead to the win screen.

```
├── A) Kneel before the queen → "Rise, Sir <YourName>."
├── B) Share the honor with helpers → ⭐+5, others knighted too
├── C) Ask if Grey the wolf can be honored → Grey bows! Court loves it
└── D) Accept with quiet dignity → "First commoner in 300 years."
```

---

## 🗝️ Item Impact Summary

| Item | Gained From | Helps With |
|---|---|---|
| **Wolf Companion (Grey)** | Taming wolf | Troll, bear, castle wall, throne room |
| **Dagger** (several types) | Village, merchant, robbery | Wolf fight, troll, bear, Malvorn |
| **Healing Potion** | Running from wolf, merchant | Mountain bear passage, tavern rest |
| **Evidence Scroll** | Stone chest in ruins | Negotiating at siege, exposing Malvorn |
| **Amulet of Valdorn** | Altar in ruins | Siege stealth, exposing Malvorn |
| **Armor** | Market, army squad | Rally fights, siege, throne combat |
| **Agent's Report** | Drunk spy in tavern | Appealing to Malvorn's conscience |
| **Passage Map** | Dort in tavern | Getting into the castle clean |
| **Army Escort** | Asking Aldric | Storming castle gates openly |
| **Wolf Pelt / Bear trophies** | Killing animals | Selling for 💰 in market |

---

## ☠️ Death Paths

- Wolf fight without dagger (low HP)
- Troll fight unprepared
- Mountain bear without potion/wolf
- Storming castle gate alone
- Malvorn single combat underprepared
- Accepting Malvorn's offer (worst ending)

## 🏆 "Golden" Run

To maximize your chances:
1. Take letter + dagger from village
2. **Tame** the wolf (Grey becomes MVP)
3. Riddle the troll (free gold)
4. Help merchant (discount dagger/potion)
5. Use wolf to scare bear
6. **Take both amulet + evidence** in ruins
7. Pick any city approach
8. Buy armor, ask Malvorn info, visit thieves' guild
9. Get Dort's map + Sable's report + Mira's intel in tavern
10. Join army with squad (armor + token)
11. Rally villagers at Bren
12. Use servants' passage → throne room
13. **Expose the conspiracy** — clean win, no fight needed

---

Total scenes: **16** · Total choices: **64** · Major branches: **~40** · Estimated playtime: **25–40 min**
