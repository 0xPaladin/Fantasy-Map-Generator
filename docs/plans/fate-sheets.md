# Plan — FATE Character Sheets for Burg Organizations & States/Kingdoms

**Created:** 2026-12-01
**Status:** Complete — Phases 1–5 implemented
**Branch:** `fate-sheets`
**Companions:** [pathfinder-burg-organizations.md](pathfinder-burg-organizations.md), [kingdom-sheet.md](kingdom-sheet.md)

---

## 1. Executive Summary & Locked-In Decisions

Both **Burg Organizations** (`burg.downtime`) and **States / Kingdoms** (`state.kingdom`) currently model entities as Pathfinder character/subsystem sheets (PF1e Ultimate Campaign Downtime and PF2e Kingmaker, respectively). This plan adds an **alternative, optional FATE character sheet ruleset** for both Burg Organizations and States/Kingdoms, controlled by a **clickable colored rule-system pill** (`Pathfinder` / `FATE`) in the top-right corner of either dialog.

### Locked-In Design Decisions

1. **Map-Wide Rule System Toggle (`options.map.ruleSystem: "pathfinder" | "fate"`)**:
   - Stored in `options.map.ruleSystem` (defaulting to `"pathfinder"` via Zod `.default("pathfinder")` in `mapSchema`, so all existing `.map` files load seamlessly in Pathfinder mode).
   - Switching the colored pill in either `BurgOrganizationsEditor` or `KingdomSheet` updates `options.map.ruleSystem` across the map, persists via `Options.save()` / `Pack.markChanged()`, immediately swaps the active dialog's UI, and refreshes open parent summaries (`BurgEditor`, `StatesEditor`).
2. **Non-Destructive Parallel Storage**:
   - Switching rule systems **never deletes or overwrites** data from the other system:
     - **Burgs**: `burg.downtime?: BurgDowntimeState` (Pathfinder) and `burg.fate?: BurgFateState` (FATE) coexist independently on `Burg` (`.map` record 17). When `burg.fate.organizations` is empty, `delete burg.fate` keeps `.map` saves clean. Locked burgs preserve `burg.fate` across `Burgs.regenerate()`.
     - **States**: `state.kingdom?: KingdomSheet` (Pathfinder) and `state.fateKingdom?: FateSheet` (FATE) coexist independently on `State` (`.map` record 14). `delete state.fateKingdom` on removal keeps `.map` saves clean.
3. **Opt-In Creation for State/Kingdom FATE Sheets**:
   - Matching Pathfinder's `KingdomSheet` flow, opening a State in `FATE` mode when `state.fateKingdom` is absent displays a lightweight **"Create FATE Sheet"** prompt (pre-filled with `state.name`) rather than silently mutating the state on open. This keeps the `StatesEditor` pencil icon `inactive` until the user explicitly creates a sheet for that state in the active ruleset.
4. **Top-Right Colored Rule-System Pill**:
   - Rendered in the top-right header slot of **both** `BurgOrganizationsEditor` and `KingdomSheet` (in both Pathfinder and FATE modes).
   - Distinct per-system palette:
     - **Pathfinder**: Warm crimson/parchment pill (`#fde8e8` background, `#e5a3a3` border, `#8b1e1e` text) — `Pathfinder ▾`.
     - **FATE**: Crisp cobalt/indigo pill (`#e3f2fd` background, `#90caf9` border, `#0d47a1` text) — `FATE ▾`.
   - Clicking opens a lightweight inline dropdown/popover (`Pathfinder` | `FATE`) to switch systems in place; clicking outside or pressing `Escape` dismisses it.
5. **Shared FATE Sheet Schema & Reusable Card UI**:
   - Organizations and Kingdoms share one core `FateSheet` data shape (`name`, `aspects`, `skills`, `feats`, `stress`, `consequences`, `description`) and one shared FATE card view helper (`src/ui/fate-sheet-view.ts`), with `FateOrganization` adding `id` and `parent?: FateOrganizationRef`.

```mermaid
flowchart LR
    PILL["Top-Right Rule Pill<br/>(Pathfinder ▾ / FATE ▾)"] -->|"sets"| OPT["options.map.ruleSystem<br/>('pathfinder' | 'fate')"]
    OPT -->|"switches view"| BOE["BurgOrganizationsEditor"]
    OPT -->|"switches view"| KS["KingdomSheet"]

    BOE -->|"Pathfinder"| BDT["burg.downtime<br/>(Orgs, Teams, Buildings, Rooms)"]
    BOE -->|"FATE"| BF["burg.fate<br/>(FateOrganization[] + parent)"]

    KS -->|"Pathfinder"| SK["state.kingdom<br/>(PF2e Kingmaker Sheet)"]
    KS -->|"FATE"| SFK["state.fateKingdom<br/>(FateSheet)"]

    BF & SFK --- VIEW["Shared FATE Card UI<br/>(src/ui/fate-sheet-view.ts)"]
```

---

## 2. Data Model (`src/types/fate.ts`, `Burg`, `State`, & `Options`)

### 2.1. Core FATE Interfaces (`src/types/fate.ts`)

```ts
// src/types/fate.ts

export type RuleSystem = "pathfinder" | "fate";

export type FateFeatType = "bonus" | "swap" | "exception";

export interface FateSkillTier {
  /** Skill rank bonus from +1 (Average) to +8 (Legendary). */
  bonus: number;
  /** Skill names sitting at this bonus rank. */
  skills: string[];
}

export interface FateFeat {
  name: string;
  type: FateFeatType;
  text: string;
}

export interface FateStressTrack {
  /** Shift capacity of each stress box (e.g. [1, 2, 3] or [1, 1, 1]). */
  boxes: number[];
  /** Checked state of each box; invariant: filled.length === boxes.length. */
  filled: boolean[];
}

/** Shared FATE character sheet used for both States/Kingdoms and Burg Organizations. */
export interface FateSheet {
  name: string;
  aspects: string[];
  skills: FateSkillTier[];
  feats: FateFeat[];
  stress: FateStressTrack;
  consequences: string[];
  description: string;
}

export interface FateOrganizationRef {
  burgId: number;
  organizationId: string;
}

export interface FateOrganization extends FateSheet {
  id: string;
  parent?: FateOrganizationRef;
}

export interface BurgFateState {
  organizations: FateOrganization[];
}
```

### 2.2. Host Entity & Map Option Additions

1. **`src/model/options/options-schema.ts` & `src/model/options/options-model.ts`**:
   - Add `ruleSystem: z.enum(["pathfinder", "fate"]).default("pathfinder")` to `mapSchema`.
   - Set `ruleSystem: "pathfinder"` in `OptionsModel.getDefaultOptions().map`.
   - Add `RuleSystemModel.set(system: RuleSystem)` (or helper on `Options`) that validates `"pathfinder" | "fate"`, writes `options.map.ruleSystem`, calls `Options.save()` and `Pack.markChanged()`, and notifies open views.
2. **`src/model/political/burgs-generator.ts` (`Burg`)**:
   - Add `fate?: BurgFateState` alongside `downtime?: BurgDowntimeState`.
3. **`src/model/political/states-generator.ts` (`State`)**:
   - Add `fateKingdom?: FateSheet` alongside `kingdom?: KingdomSheet`.

### 2.3. Validation & Invariants

- **`skills[].bonus`**: Integer clamped to `1..8`. At most one `FateSkillTier` entry per bonus level (merging or rejecting duplicate bonus tiers, sorted descending `8 -> 1` for display). Empty skill strings trimmed and ignored.
- **`feats[].type`**: Must be `"bonus" | "swap" | "exception"`.
- **`stress`**: `boxes` values are positive integers (`>= 1`, default starter track `[1, 2, 3]` with `filled: [false, false, false]`). Adding a box appends `(lastBox + 1)` (or `1`) and `false`; removing a box pops/splices the matching index from both `boxes` and `filled` so `boxes.length === filled.length` always holds.
- **`parent` on `FateOrganization`**: References `{ burgId, organizationId }` of an existing `FateOrganization` in `pack.burgs[burgId].fate.organizations`. Rejects self-reference (`burgId === burg.i && organizationId === org.id`) and ancestor cycles (`A -> B -> A`). Deleting a parent organization automatically clears stale `parent` pointers on any child `FateOrganization` across `pack.burgs`.

---

## 3. Model Layer (`src/model/political/fate-sheets.ts`)

A pure model module `FateSheets` (exposed on `window.FMG` in `src/app/fmg.ts`) owning all state mutations and validation for both Burg FATE Organizations and State FATE Kingdoms, plus shared sheet-field helpers so mutations never duplicate logic:

### 3.1. Shared Sheet Field Helpers (operate on any `FateSheet`)
- `createDefaultSheet(name: string): FateSheet` — initializes `{ name, aspects: [""], skills: [], feats: [], stress: { boxes: [1, 2, 3], filled: [false, false, false] }, consequences: [], description: "" }` (or `aspects: []` when empty).
- `setName(sheet, name)` — trims and requires non-empty name.
- `addAspect(sheet, text = "")`, `setAspect(sheet, index, text)`, `removeAspect(sheet, index)`.
- `addSkillTier(sheet, bonus?)` — picks highest unused bonus in `1..4` (or `1`), `setSkillTierBonus(sheet, tierIndex, bonus)`, `removeSkillTier(sheet, tierIndex)`.
- `addSkill(sheet, tierIndex, skillName)`, `setSkill(sheet, tierIndex, skillIndex, skillName)`, `removeSkill(sheet, tierIndex, skillIndex)`.
- `addFeat(sheet, feat?: Partial<FateFeat>)`, `updateFeat(sheet, index, patch)`, `removeFeat(sheet, index)`.
- `toggleStressBox(sheet, index)`, `addStressBox(sheet, value?)`, `setStressBoxValue(sheet, index, value)`, `removeStressBox(sheet, index)`.
- `addConsequence(sheet, text = "")`, `setConsequence(sheet, index, text)`, `removeConsequence(sheet, index)`.
- `setDescription(sheet, description)`.

### 3.2. Burg FATE Organization Operations
- `getBurgOrganizations(burgId: number): FateOrganization[]`
- `addOrganization(burgId: number, name?: string): FateOrganization` — creates `forg1`, `forg2`… in `burg.fate.organizations`, marks `Pack.markChanged()`.
- `removeOrganization(burgId: number, orgId: string): void` — removes the organization, cleans up `parent` references across all burgs pointing to `{ burgId, organizationId: orgId }`, and deletes `burg.fate` if `organizations` is now empty.
- `setOrganizationParent(burgId: number, orgId: string, parent: FateOrganizationRef | null): void` — validates existence, non-self, and cycle-freedom.
- `withOrganization(burgId: number, orgId: string, fn: (org: FateOrganization) => void): void` — applies any shared `FateSheet` mutation and calls `Pack.markChanged()`.

### 3.3. State / Kingdom FATE Sheet Operations
- `hasKingdom(stateId: number): boolean`
- `getKingdom(stateId: number): FateSheet | undefined`
- `createKingdom(stateId: number, name?: string): FateSheet` — initializes `state.fateKingdom = createDefaultSheet(name?.trim() || state.name)` and marks `Pack.markChanged()`.
- `removeKingdom(stateId: number): void` — `delete state.fateKingdom` and marks `Pack.markChanged()`.
- `withKingdom(stateId: number, fn: (sheet: FateSheet) => void): void` — applies any shared `FateSheet` mutation and calls `Pack.markChanged()`.

---

## 4. UI & Dialog Design

### 4.1. Shared Rule-System Pill (`src/ui/rule-system-pill.ts`)

A small reusable UI helper shared by `BurgOrganizationsEditor` and `KingdomSheet`:
- **Markup**:
  ```html
  <div class="ruleSystemPicker">
    <button type="button" class="ruleSystemPill ruleSystem--fate" data-action="toggle-rule-menu" data-tip="Click to switch rule system">
      FATE ▾
    </button>
    <div class="ruleSystemMenu" hidden>
      <button type="button" data-rule-system="pathfinder">Pathfinder</button>
      <button type="button" data-rule-system="fate">✓ FATE</button>
    </div>
  </div>
  ```
- **Styling**:
  - `.ruleSystemPill`: rounded pill (`border-radius: 1em; padding: 1px 0.65em; font-size: 0.88em; font-weight: 600; cursor: pointer`).
  - `.ruleSystem--pathfinder`: `background: #fde8e8; border: 1px solid #e5a3a3; color: #8b1e1e`.
  - `.ruleSystem--fate`: `background: #e3f2fd; border: 1px solid #90caf9; color: #0d47a1`.
  - `.ruleSystemMenu`: floating dropdown card anchored `right: 0; top: calc(100% + 3px); z-index: 20` inside `.ruleSystemPicker { position: relative }`.
- **Behavior**:
  - Selecting the other system sets `options.map.ruleSystem`, saves options, invokes the host dialog's `onSwitchRuleSystem(next)` callback to re-render the dialog immediately, and refreshes `StatesEditor` (if open in DOM) and `BurgEditor` (if open for a burg).

### 4.2. Shared FATE Card Renderer (`src/ui/fate-sheet-view.ts`)

Renders the FATE character sheet fields inside a clean `.fateCard` container, parameterized by `{ scopeId, sheet, headerSlotHtml }`:

| Section | Layout & Controls |
| :--- | :--- |
| **Card Header** | Customized by caller: **Org Card** renders `[▾/▸] [Name input] [Parent select] … [🗑 Remove]`; **Kingdom Card** renders `[Kingdom Name input]`. |
| **Aspects** | Section header `Aspects` + `+ Aspect` button. Vertical stack of `<input class="fateAspectInput" value="…" placeholder="Aspect (e.g. High Concept, Trouble…)" />` + `×` remove button. |
| **Skills** | Section header `Skills` + `+ Tier` button. Rows sorted high-to-low (`+8` → `+1`): `[Bonus <select> +1..+8 (with ladder label tooltip)]` `[Skill chips with × + inline "+ skill" input]` `[× remove tier]`. |
| **Feats** | Section header `Feats` + `+ Feat` button. Each row: `[Name input (28%)]` `[Type <select>: bonus | swap | exception (18%)]` `[Effect text input (flex)]` `[× remove]`. |
| **Stress** | Inline row: `Stress:` followed by clickable square/pill boxes (`[1] [2] [3]`, filled state highlighted with accent color & check/cross; double-click or compact number input to edit box value) + `+ Box` / `− Box` buttons. |
| **Consequences** | Section header `Consequences` + `+ Consequence` button. Vertical stack of `<input class="fateConsequenceInput" value="…" placeholder="Consequence (e.g. Mild -2: …)" />` + `×` remove button. |
| **Description** | Full-width `<textarea class="fateDescription" rows="3" placeholder="Description…">` bound on `change`/`input`. |

### 4.3. Burg Organizations Dialog (`src/controllers/political/burgs/burg-organizations-editor.ts`)

Branches cleanly on `options.map.ruleSystem`:

#### Mode A — `FATE`:
1. **Top Bar (`.boSummary` — 3 columns)**:
   - **Left**: `<strong>{{burg.name}}</strong>`
   - **Center**: `{{count}} Orgs`
   - **Right**: Colored `FATE ▾` rule-system pill.
   - *(Tabs bar and Buildings panel are hidden in FATE mode.)*
2. **Add Org Row (`.boQuick`)**:
   - Single line: `<input id="boNewFateOrgName" placeholder="Organization name" />` + `<button data-action="create-fate-org">+ Create Organization</button>`.
3. **Org Cards (`#boOrgCards`)**:
   - One collapsible `.boCard` per `FateOrganization` in `burg.fate.organizations`:
     - **Card Top Row**: Collapse toggle (`▾`/`▸`), inline **Name** `<input>`, **Parent** `<select>` (`None` + all other `FateOrganization` entries across `pack.burgs` formatted as `<Org Name> - <Burg Name>`), and `Remove` (`icon-trash`) button on the right.
     - **Card Body**: Shared FATE sheet fields (`aspects`, `skills`, `feats`, `stress`, `consequences`, `description`).

#### Mode B — `Pathfinder`:
- Preserves the existing Pathfinder Organizations & Teams / Buildings & Rooms tabs and cards unchanged, adding the colored `Pathfinder ▾` rule-system pill to the top-right slot of `.boSummary`.

### 4.4. State / Kingdom Dialog (`src/controllers/political/kingdom-sheet.ts`)

Branches cleanly on `options.map.ruleSystem`:

#### Mode A — `FATE`:
1. **Top Bar (`.ksHeader` — 2 sides)**:
   - **Left**: `Kingdom Name` (`state.fateKingdom?.name ?? state.name`, plus subtle `state.fullName` when distinct).
   - **Right**: Colored `FATE ▾` rule-system pill.
   - *(Kingmaker badges and Overview / Territory / Settlements tabs are hidden in FATE mode.)*
2. **Body (`#ksBody`)**:
   - **When `!state.fateKingdom` (Opt-in Creation)**:
     - Compact creation prompt: `<label>Kingdom name <input id="fateKingdomCreateName" value="{{state.name}}" /></label>` + `<button id="fateKingdomCreate">Create FATE Sheet</button>`.
   - **When `state.fateKingdom` exists**:
     - Single **Kingdom Card** rendering all FATE sheet fields (`name`, `aspects`, `skills`, `feats`, `stress`, `consequences`, `description`).
     - Footer (`#ksFooter`): `<button id="fateKingdomRemove">Remove sheet</button>` (with confirmation dialog, matching Pathfinder).

#### Mode B — `Pathfinder`:
- Preserves the existing PF2e Kingmaker creation view, header badges, and Overview / Territory / Settlements tabs, placing the colored `Pathfinder ▾` rule-system pill at the top-right end of `.ksHeader`.

### 4.5. Parent Editor Entry Points (`BurgEditor` & `StatesEditor`)

1. **`src/controllers/political/burgs/burg-editor.ts`**:
   - Update `burgDowntimeLine` tooltip and `updateBurgDowntimeSummary(burg)`:
     - When `options.map.ruleSystem === "fate"`: reads `burg.fate?.organizations.length ?? 0`, showing `None` when `0` or `{{count}} orgs • FATE` when `> 0`.
     - When `options.map.ruleSystem === "pathfinder"`: keeps existing Pathfinder summary (`{{count}} orgs • {{headcount}} people • {{count}} buildings`).
   - Dialog title of `BurgOrganizationsEditor`: `"Organizations — {{burg}}"` in FATE mode vs. `"Organizations & Buildings — {{burg}}"` in Pathfinder mode.
2. **`src/controllers/political/states-editor.ts`**:
   - For each state row's `data-col="kingdom"` `<span class="icon-pencil">`:
     - When `options.map.ruleSystem === "fate"`: active when `Boolean(s.fateKingdom)`, tooltip `"Edit kingdom sheet (FATE): {{name}}"` or `"Create kingdom sheet (FATE)"`.
     - When `options.map.ruleSystem === "pathfinder"`: active when `Boolean(s.kingdom)`, existing tooltip.
   - Switching the rule pill inside `KingdomSheet` (or creating/removing a sheet) refreshes `statesTable` if `#statesEditor` is open so row pencil icons stay in sync immediately.

---

## 5. Architecture & File Inventory

| Layer | File Path | Responsibility |
| :--- | :--- | :--- |
| **Types** | `src/types/fate.ts` | `RuleSystem`, `FateFeatType`, `FateSkillTier`, `FateFeat`, `FateStressTrack`, `FateSheet`, `FateOrganizationRef`, `FateOrganization`, `BurgFateState`. |
| **Options** | `src/model/options/options-schema.ts`, `src/model/options/options-model.ts` | Add `ruleSystem: z.enum(["pathfinder", "fate"]).default("pathfinder")` to `mapSchema` and defaults. |
| **Model** | `src/model/political/burgs-generator.ts`, `src/model/political/states-generator.ts` | Add `fate?: BurgFateState` to `Burg` and `fateKingdom?: FateSheet` to `State`. |
| **Model** | `src/model/political/fate-sheets.ts` | `FateSheets` singleton: CRUD & field mutations for `burg.fate` organizations (with cross-burg `parent` & cycle validation) and `state.fateKingdom`. |
| **UI (Shared)** | `src/ui/rule-system-pill.ts` | Colored `Pathfinder` / `FATE` top-right pill + click dropdown switcher updating `options.map.ruleSystem`. |
| **UI (Shared)** | `src/ui/fate-sheet-view.ts` | Reusable renderer, scoped CSS, and delegated DOM event binder for `FateSheet` cards (`aspects`, `skills`, `feats`, `stress`, `consequences`, `description`). |
| **Controllers** | `src/controllers/political/burgs/burg-organizations-editor.ts` | Integrate rule-system pill; render FATE Org Dialog (`Top: name | # Orgs | rule system`, `Add org row`, `Org Cards with parent`) when `ruleSystem === "fate"`. |
| **Controllers** | `src/controllers/political/kingdom-sheet.ts` | Integrate rule-system pill; render FATE Kingdom Dialog (`Top: Kingdom Name | Rule System`, opt-in creation, `Kingdom Card`) when `ruleSystem === "fate"`. |
| **Controllers** | `src/controllers/political/burgs/burg-editor.ts`, `src/controllers/political/states-editor.ts` | Rule-system-aware summary text and pencil icon active/tooltip states. |
| **App Surface** | `src/app/fmg.ts` | Expose `FateSheets` on `window.FMG`. |
| **Docs** | `docs/architecture/data-model.md`, `docs/wiki/` | Document `options.map.ruleSystem`, `burg.fate`, and `state.fateKingdom`; run `npm run generate:assistant-context`. |

---

## 6. Phased Implementation Roadmap

| Phase | Scope & Deliverables | Exit / Verification Criteria |
| :--- | :--- | :--- |
| **Phase 1: Types, Map Option & `FateSheets` Model** ✅ | Create `src/types/fate.ts`; add `options.map.ruleSystem` (`options-schema.ts`, `options-model.ts`); add `Burg.fate` & `State.fateKingdom`; implement `src/model/political/fate-sheets.ts` + `fate-sheets.test.ts`; expose `FateSheets` in `src/app/fmg.ts`. | Unit tests verify `options.map.ruleSystem` schema/default (`"pathfinder"` on legacy maps), CRUD on `burg.fate` & `state.fateKingdom`, skill bonus clamping (`1..8`), stress `boxes`/`filled` length invariant, cross-burg `parent` cycle rejection & orphan cleanup, locked-burg regeneration survival, and clean `delete` when empty. |
| **Phase 2: Shared Rule Pill & FATE Card View** ✅ | Implement `src/ui/rule-system-pill.ts` and `src/ui/fate-sheet-view.ts` + `fate-sheet-view.test.ts`. | jsdom tests verify clicking the colored pill opens the switcher and flips `options.map.ruleSystem`, and verify adding/editing/removing aspects, skill tiers (`1–8`) & skill names, feats (`bonus`/`swap`/`exception`), stress boxes & filled checkboxes, consequences, and description. |
| **Phase 3: Burg Organizations FATE Mode** ✅ | Wire rule pill + FATE mode into `burg-organizations-editor.ts` and rule-aware summary into `burg-editor.ts`; extend `burg-organizations-editor.test.ts` and `burg-editor.test.ts`. | jsdom tests verify the 3-part FATE Org Dialog (`name | # Orgs | rule system`, add-org row, Org Card with `parent` + FATE fields), live switching between Pathfinder and FATE without data loss in either `burg.downtime` or `burg.fate`, and memory cleanup on close. |
| **Phase 4: State / Kingdom FATE Mode** ✅ | Wire rule pill + FATE mode into `kingdom-sheet.ts` and rule-aware pencil indicator into `states-editor.ts`; extend `kingdom-sheet.test.ts` and `states-editor.test.ts`. | jsdom tests verify the 2-part FATE Kingdom Dialog (`Kingdom Name | Rule System`, opt-in creation, Kingdom Card + remove), live switching between Pathfinder and FATE preserving `state.kingdom` and `state.fateKingdom`, and `StatesEditor` pencil icon sync. |
| **Phase 5: Docs & Assistant Context** ✅ | Update `docs/architecture/data-model.md`, wiki docs, and run `npm run generate:assistant-context`. | `tsc`, `npm run lint`, `npm run build`, and full Vitest suite green. |

---

## 7. Pitfalls & Edge Cases to Guard

- **`mapSchema` is `z.strictObject`**: `ruleSystem` **must** be declared in both `mapSchema` (`options-schema.ts`) and `getDefaultOptions().map` (`options-model.ts`), or `configuration-schema.test.ts` will fail on strict key checks.
- **No cross-system Economy side effects**: `BurgDowntime.syncEconomyAdjustments` continues to reflect `burg.downtime` only (FATE sheets have no `gp/day` mechanic and never touch `burg.simAdjustments`).
- **Stress track length parity**: Never allow `stress.boxes` and `stress.filled` to drift in length; mutate both arrays together inside `FateSheets` model methods.
- **Dialog memory discipline**: Per `CONTEXT.md`, both `BurgOrganizationsEditor` and `KingdomSheet` must remove any open `.ruleSystemMenu` listener and release DOM/entity references on `close()`.
