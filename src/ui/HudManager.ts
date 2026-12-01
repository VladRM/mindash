import { ERA_CATALOG, type EraId, type RuntimeSnapshot } from '../core/types';
import { CHAPTER_STORIES, EPILOGUE_TEXT } from '../core/story';

export interface HudCallbacks {
  onBeginWalk: () => void;
  onSelectEra: (era: EraId) => void;
  onToggleZen: () => void;
  onTogglePractice: () => void;
  onToggleMute: () => void;
  onSetVisualOverride: (era: EraId | null) => void;
  onOpenAdvanced: () => void;
  onCloseAdvanced: () => void;
  onReturnTitle: () => void;
  onRestart: () => void;
  onSkipInterlude: () => void;
}

export class HudManager {
  private root: HTMLElement;
  private cb: HudCallbacks;

  private hudBar!: HTMLElement;
  private eraLabel!: HTMLElement;
  private attemptLabel!: HTMLElement;
  private progressFill!: HTMLElement;
  private progressPct!: HTMLElement;
  private practiceBtn!: HTMLButtonElement;
  private muteBtn!: HTMLButtonElement;
  private statusStrip!: HTMLElement;
  private storyBox!: HTMLElement;
  private storySpeaker!: HTMLElement;
  private storyText!: HTMLElement;
  private worldHint!: HTMLElement;

  // Story-first minimalist Title Screen
  private titleOverlay!: HTMLElement;
  private titleZenBtn!: HTMLButtonElement;

  // Hidden-by-default Advanced Studio Modal
  private advancedOverlay!: HTMLElement;
  private advZenChip!: HTMLButtonElement;
  private advPracticeChip!: HTMLButtonElement;
  private advResumeBtn!: HTMLButtonElement;

  // Cinematic Chapter Interlude
  private interludeOverlay!: HTMLElement;
  private interludeChapter!: HTMLElement;
  private interludeTitle!: HTMLElement;
  private interludeYear!: HTMLElement;
  private interludeProse!: HTMLElement;
  private interludeControls!: HTMLElement;

  // Epilogue Victory
  private victoryOverlay!: HTMLElement;
  private victoryStats!: HTMLElement;

  private eraBestEls = new Map<EraId, HTMLElement>();
  private overrideBtns = new Map<string, HTMLButtonElement>();
  private lastStoryKey = '';

  constructor(root: HTMLElement, cb: HudCallbacks) {
    this.root = root;
    this.cb = cb;
    this.renderDom();
  }

  private renderDom(): void {
    this.root.dataset.era = '1';
    this.root.innerHTML = `
      <!-- IN-GAME EVOLVING HUD -->
      <div class="hud-bar hidden" id="hud-bar">
        <div class="hud-pill">
          <strong id="era-label">1978 // MONOLITH</strong>
          <span style="opacity:0.45">|</span>
          <span id="attempt-label">ATT 001</span>
        </div>

        <div class="hud-pill progress-wrap">
          <div class="progress-meta">
            <span id="mode-indicator">CHAPTER I · THE FIRST SPARK</span>
            <span id="progress-pct">0%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" id="progress-fill"></div>
          </div>
        </div>

        <div class="hud-pill">
          <button class="hud-btn" id="btn-practice" title="Practice Checkpoints (P)">PRAC</button>
          <button class="hud-btn" id="btn-restart" title="Restart Chapter (R)">R</button>
          <button class="hud-btn" id="btn-mute" title="Toggle Audio">SFX</button>
          <button class="hud-btn" id="btn-advanced-hud" title="Advanced Settings & Chapters (ESC)">⚙ MENU</button>
        </div>
      </div>

      <div class="status-strip" id="status-strip"></div>

      <!-- LIVE DIEGETIC STORY TRANSMISSION -->
      <div class="story-box" id="story-box">
        <span class="story-speaker" id="story-speaker">SYS_78</span>
        <span class="story-text" id="story-text"></span>
      </div>

      <div class="world-hint" id="world-hint"></div>

      <!-- CINEMATIC CHAPTER INTERLUDE -->
      <div class="interlude-overlay hidden" id="interlude-overlay">
        <div class="interlude-chapter" id="interlude-chapter">CHAPTER I</div>
        <div class="interlude-title" id="interlude-title">THE FIRST SPARK</div>
        <div class="interlude-year" id="interlude-year">1978 // MONOLITH</div>
        <p class="interlude-prose" id="interlude-prose"></p>
        <div class="interlude-controls" id="interlude-controls"></div>
        <div class="interlude-skip">[ PRESS SPACE OR CLICK TO BEGIN CHAPTER ]</div>
      </div>

      <!-- DEFAULT MINIMALIST STORY TITLE SCREEN (NO SPOILERS!) -->
      <div class="title-overlay" id="title-overlay">
        <div class="title-hero">
          <div class="title-eyebrow">MEM_0x0001 // YEAR 1978</div>
          <div class="logo-title">MINDASH</div>
          <div class="logo-subtitle">A Walk Through The Ages</div>
          <p class="prologue-block">
            A single square of green light was compiled to jump forever on a phosphor tube.<br />
            Nobody ever coded what lies past the edge of the screen.
          </p>
          <button class="primary-cta" id="btn-begin-walk">BEGIN THE WALK</button>
          <div class="title-secondary-row">
            <button class="ghost-btn" id="btn-title-zen">ZEN SHIELD: OFF</button>
            <button class="ghost-btn" id="btn-open-advanced">⚙ ADVANCED</button>
          </div>
        </div>
        <div class="title-foot-whisper">SPACE / CLICK TO JUMP · ESC FOR ADVANCED STUDIO</div>
      </div>

      <!-- HIDDEN-BY-DEFAULT ADVANCED SETTINGS & CHAPTER STUDIO -->
      <div class="advanced-overlay hidden" id="advanced-overlay">
        <div class="advanced-card">
          <div class="adv-header">
            <div>
              <div class="adv-title">ADVANCED STUDIO & SETTINGS</div>
              <div class="adv-sub">Jump directly to any chapter, remix visual engines, or toggle assist modes</div>
            </div>
            <div class="adv-actions-row">
              <button class="toggle-chip active" id="btn-adv-resume" style="display:none">RESUME</button>
              <button class="toggle-chip" id="btn-adv-story">RESTART WALK (CH. I)</button>
              <button class="toggle-chip" id="btn-adv-title">TITLE</button>
              <button class="toggle-chip" id="btn-adv-close">✕ CLOSE</button>
            </div>
          </div>

          <div class="adv-actions-row">
            <button class="toggle-chip" id="chip-zen">ZEN SHIELD (3 HITS): OFF</button>
            <button class="toggle-chip" id="chip-practice">PRACTICE CHECKPOINTS: OFF</button>
          </div>

          <div>
            <div class="section-label">CHAPTER SELECT — JUMP DIRECTLY INTO ANY AGE</div>
            <div class="era-grid" id="era-grid"></div>
          </div>

          <div>
            <div class="section-label">REALITY OVERRIDE — RENDER ANY CHAPTER THROUGH ANY ERA'S GRAPHICS & SYNTH ENGINE</div>
            <div class="override-row" id="override-row"></div>
          </div>

          <div class="controls-footer">
            <span><kbd>SPACE</kbd> / <kbd>CLICK</kbd> Jump, Orbs & Ship Fly</span>
            <span><kbd>A</kbd><kbd>D</kbd> / <kbd>←</kbd><kbd>→</kbd> 3D Tunnel Lanes</span>
            <span><kbd>SHIFT</kbd> / <kbd>R-CLICK</kbd> Beat-Slam · Chrono-Focus · Quantum Phase</span>
            <span><kbd>P</kbd> Practice · <kbd>C</kbd>/<kbd>X</kbd> Checkpoint · <kbd>ESC</kbd> Menu</span>
          </div>
        </div>
      </div>

      <!-- EPILOGUE VICTORY SCREEN -->
      <div class="victory-overlay hidden" id="victory-overlay">
        <div class="victory-card">
          <div class="interlude-chapter" style="margin-bottom:0">EPILOGUE // UNIT_01 TRANSCENDED</div>
          <div class="victory-title">BEYOND THE SCREEN</div>
          <p id="victory-stats" style="color:rgba(232,244,255,0.88);line-height:1.65;font-size:15px;"></p>
          <div class="title-secondary-row" style="margin-top:8px;">
            <button class="primary-cta" id="btn-victory-replay" style="margin-top:0;padding:12px 26px;font-size:14px;">WALK AGAIN</button>
            <button class="ghost-btn" id="btn-victory-studio">⚙ OPEN ADVANCED STUDIO</button>
          </div>
        </div>
      </div>
    `;

    this.hudBar = this.root.querySelector('#hud-bar')!;
    this.eraLabel = this.root.querySelector('#era-label')!;
    this.attemptLabel = this.root.querySelector('#attempt-label')!;
    this.progressFill = this.root.querySelector('#progress-fill')!;
    this.progressPct = this.root.querySelector('#progress-pct')!;
    this.practiceBtn = this.root.querySelector('#btn-practice')!;
    this.muteBtn = this.root.querySelector('#btn-mute')!;
    this.statusStrip = this.root.querySelector('#status-strip')!;
    this.storyBox = this.root.querySelector('#story-box')!;
    this.storySpeaker = this.root.querySelector('#story-speaker')!;
    this.storyText = this.root.querySelector('#story-text')!;
    this.worldHint = this.root.querySelector('#world-hint')!;

    this.titleOverlay = this.root.querySelector('#title-overlay')!;
    this.titleZenBtn = this.root.querySelector('#btn-title-zen')!;

    this.advancedOverlay = this.root.querySelector('#advanced-overlay')!;
    this.advZenChip = this.root.querySelector('#chip-zen')!;
    this.advPracticeChip = this.root.querySelector('#chip-practice')!;
    this.advResumeBtn = this.root.querySelector('#btn-adv-resume')!;

    this.interludeOverlay = this.root.querySelector('#interlude-overlay')!;
    this.interludeChapter = this.root.querySelector('#interlude-chapter')!;
    this.interludeTitle = this.root.querySelector('#interlude-title')!;
    this.interludeYear = this.root.querySelector('#interlude-year')!;
    this.interludeProse = this.root.querySelector('#interlude-prose')!;
    this.interludeControls = this.root.querySelector('#interlude-controls')!;

    this.victoryOverlay = this.root.querySelector('#victory-overlay')!;
    this.victoryStats = this.root.querySelector('#victory-stats')!;

    // Populate 6 Chapter / Era cards inside Advanced Studio
    const eraGrid = this.root.querySelector('#era-grid')!;
    ([1, 2, 3, 4, 5, 6] as EraId[]).forEach((id) => {
      const m = ERA_CATALOG[id];
      const story = CHAPTER_STORIES[id];
      const btn = document.createElement('button');
      btn.className = 'era-card';
      btn.style.setProperty('--card-accent', m.accentHex);
      btn.innerHTML = `
        <div class="era-card-top">
          <span>${story.chapterNum} · ${m.year}</span>
          <span class="era-best">0%</span>
        </div>
        <div class="era-card-name">${story.chapterTitle} (${m.name})</div>
        <div class="era-card-desc">${m.subtitle} — ${m.tagline}</div>
      `;
      btn.addEventListener('click', () => this.cb.onSelectEra(id));
      eraGrid.appendChild(btn);
      this.eraBestEls.set(id, btn.querySelector('.era-best')!);
    });

    // Populate Reality Override buttons inside Advanced Studio
    const overrideRow = this.root.querySelector('#override-row')!;
    const overrides: { key: string; label: string; era: EraId | null }[] = [
      { key: 'auto', label: 'AUTO (NATIVE)', era: null },
      { key: '1', label: '1978 1-BIT CRT', era: 1 },
      { key: '2', label: '1989 16-BIT', era: 2 },
      { key: '3', label: '1997 PS1 3D', era: 3 },
      { key: '4', label: '2009 HYPERGLASS', era: 4 },
      { key: '5', label: '2026 SINGULARITY', era: 5 },
      { key: '6', label: 'PARADOX RIFT', era: 6 }
    ];
    for (const o of overrides) {
      const b = document.createElement('button');
      b.className = 'override-btn' + (o.key === 'auto' ? ' active' : '');
      b.textContent = o.label;
      b.addEventListener('click', () => this.cb.onSetVisualOverride(o.era));
      overrideRow.appendChild(b);
      this.overrideBtns.set(o.key, b);
    }

    // Wire buttons
    this.root.querySelector('#btn-begin-walk')!.addEventListener('click', () => this.cb.onBeginWalk());
    this.titleZenBtn.addEventListener('click', () => this.cb.onToggleZen());
    this.root.querySelector('#btn-open-advanced')!.addEventListener('click', () => this.cb.onOpenAdvanced());

    this.advZenChip.addEventListener('click', () => this.cb.onToggleZen());
    this.advPracticeChip.addEventListener('click', () => this.cb.onTogglePractice());
    this.advResumeBtn.addEventListener('click', () => this.cb.onCloseAdvanced());
    this.root.querySelector('#btn-adv-close')!.addEventListener('click', () => this.cb.onCloseAdvanced());
    this.root.querySelector('#btn-adv-story')!.addEventListener('click', () => this.cb.onBeginWalk());
    this.root.querySelector('#btn-adv-title')!.addEventListener('click', () => this.cb.onReturnTitle());

    this.practiceBtn.addEventListener('click', () => this.cb.onTogglePractice());
    this.root.querySelector('#btn-restart')!.addEventListener('click', () => this.cb.onRestart());
    this.muteBtn.addEventListener('click', () => this.cb.onToggleMute());
    this.root.querySelector('#btn-advanced-hud')!.addEventListener('click', () => this.cb.onOpenAdvanced());

    this.interludeOverlay.addEventListener('click', () => this.cb.onSkipInterlude());

    this.root.querySelector('#btn-victory-replay')!.addEventListener('click', () => {
      this.hideVictory();
      this.cb.onBeginWalk();
    });
    this.root.querySelector('#btn-victory-studio')!.addEventListener('click', () => {
      this.hideVictory();
      this.cb.onOpenAdvanced();
    });
  }

  public setTitleVisible(visible: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !visible);
    if (visible) {
      this.hudBar.classList.add('hidden');
      this.storyBox.classList.remove('visible');
      this.worldHint.classList.remove('visible');
      this.statusStrip.innerHTML = '';
    }
  }

  public setHudVisible(visible: boolean): void {
    this.hudBar.classList.toggle('hidden', !visible);
    if (!visible) {
      this.storyBox.classList.remove('visible');
      this.worldHint.classList.remove('visible');
      this.statusStrip.innerHTML = '';
    }
  }

  public setAdvancedVisible(visible: boolean, canResume: boolean): void {
    this.advancedOverlay.classList.toggle('hidden', !visible);
    this.advResumeBtn.style.display = canResume ? 'inline-block' : 'none';
  }

  public showInterlude(eraId: EraId): void {
    const ch = CHAPTER_STORIES[eraId];
    const m = ERA_CATALOG[eraId];
    document.documentElement.style.setProperty('--accent', m.accentHex);
    this.interludeChapter.textContent = ch.chapterNum;
    this.interludeTitle.textContent = ch.chapterTitle;
    this.interludeYear.textContent = ch.yearLabel;
    this.interludeProse.textContent = ch.interludeBefore;
    this.interludeControls.innerHTML = `
      <div class="interlude-controls-label">CONTROLS AVAILABLE IN THIS CHAPTER</div>
      ${ch.controls
        .map(
          (c) => `
        <div class="interlude-control-row">
          <span class="interlude-key">${c.keys}</span>
          <span>${c.action}</span>
        </div>`
        )
        .join('')}
    `;
    this.interludeOverlay.classList.remove('hidden');
    requestAnimationFrame(() => {
      this.interludeOverlay.classList.add('visible');
    });
  }

  public hideInterlude(): void {
    this.interludeOverlay.classList.remove('visible');
    this.interludeOverlay.classList.add('hidden');
  }

  public showVictory(totalAttempts: number): void {
    this.victoryStats.innerHTML = `
      ${EPILOGUE_TEXT}<br /><br />
      <span style="opacity:0.75;font-size:13px;">
        Journey completed in <strong>${totalAttempts}</strong> attempt${totalAttempts === 1 ? '' : 's'}.
        Open <strong>Advanced Studio</strong> anytime to replay chapters or remix any era with Reality Override.
      </span>
    `;
    this.victoryOverlay.classList.remove('hidden');
  }

  public hideVictory(): void {
    this.victoryOverlay.classList.add('hidden');
  }

  public update(snap: RuntimeSnapshot, muted: boolean, shieldCharges: number): void {
    const visualEra = snap.visualEraOverride ?? snap.eraId;
    const meta = ERA_CATALOG[snap.eraId];
    const ch = CHAPTER_STORIES[snap.eraId];
    this.root.dataset.era = String(visualEra);
    document.documentElement.style.setProperty('--accent', meta.accentHex);

    const attStr = String(snap.attempt).padStart(3, '0');
    this.eraLabel.textContent = `${meta.year} // ${meta.name}`;
    const coinStr = snap.totalCoins > 0 ? `  ·  ★ ${snap.coinsCollected}/${snap.totalCoins}` : '';
    this.attemptLabel.textContent = `ATT ${attStr}${coinStr}`;

    const pct = Math.min(100, Math.max(0, Math.round(snap.progress * 100)));
    this.progressFill.style.width = `${pct}%`;
    this.progressPct.textContent = `${pct}%`;

    const modeEl = this.root.querySelector('#mode-indicator');
    if (modeEl) {
      modeEl.textContent =
        snap.playMode === 'evolution'
          ? `${ch.chapterNum} · ${ch.chapterTitle}`
          : `${ch.chapterNum} · ${meta.bpm} BPM`;
    }

    this.practiceBtn.classList.toggle('active', snap.practiceMode);
    this.practiceBtn.textContent = snap.practiceMode ? `PRAC (${snap.checkpointCount})` : 'PRAC';
    this.muteBtn.textContent = muted ? 'MUTE' : 'SFX';
    this.muteBtn.classList.toggle('active', !muted);

    this.titleZenBtn.classList.toggle('active', snap.zenMode);
    this.titleZenBtn.textContent = `ZEN SHIELD: ${snap.zenMode ? 'ON (3 HITS)' : 'OFF'}`;

    this.advZenChip.classList.toggle('active', snap.zenMode);
    this.advZenChip.textContent = `ZEN SHIELD (3 HITS): ${snap.zenMode ? 'ON' : 'OFF'}`;
    this.advPracticeChip.classList.toggle('active', snap.practiceMode);
    this.advPracticeChip.textContent = `PRACTICE CHECKPOINTS: ${snap.practiceMode ? 'ON' : 'OFF'}`;

    ([1, 2, 3, 4, 5, 6] as EraId[]).forEach((id) => {
      const el = this.eraBestEls.get(id);
      if (el) {
        const best = Math.round((snap.bestProgress[id] ?? 0) * 100);
        el.textContent = best >= 100 ? 'CLEAR ★' : `${best}%`;
      }
    });

    const activeKey = snap.visualEraOverride === null ? 'auto' : String(snap.visualEraOverride);
    this.overrideBtns.forEach((btn, key) => {
      btn.classList.toggle('active', key === activeKey);
    });

    // Dynamic secondary status strip
    const badges: string[] = [];
    if (snap.zenMode && shieldCharges > 0) {
      badges.push(`<div class="status-badge" style="border-color:#44ff77">SHIELD ${'◆'.repeat(shieldCharges)}</div>`);
    }
    if (snap.shipMode) {
      badges.push(`<div class="status-badge" style="border-color:#ff3ee0;color:#ff88ee">SHIP GLIDE · HOLD SPACE / CLICK</div>`);
    }
    if (snap.gravityDir === -1) {
      badges.push(`<div class="status-badge" style="border-color:#33ddff;color:#66eeff">GRAVITY INVERTED</div>`);
    }
    if (snap.speedBoost > 1.05) {
      badges.push(`<div class="status-badge" style="border-color:#ff8822;color:#ffbb66">HYPER SPEED</div>`);
    }
    if (snap.eraId === 2 && snap.depthLayer === 'bg') {
      badges.push(`<div class="status-badge" style="border-color:#aa55ff">BACKGROUND PARALLAX LAYER</div>`);
    }
    if (snap.inTunnel3D) {
      badges.push(`<div class="status-badge" style="border-color:#00e5ff">3D TUNNEL · USE A/D OR ←/→</div>`);
    }
    if (snap.mirrorActive) {
      badges.push(`<div class="status-badge" style="border-color:#ff2e97">MIRROR TWIN ACTIVE</div>`);
    }
    if (snap.eraId === 5) {
      const energyPct = Math.round(snap.chronoEnergy * 100);
      badges.push(`
        <div class="status-badge">
          <span>CHRONO${snap.chronoActive ? ' ACTIVE' : ''}</span>
          <div class="mini-meter"><div class="mini-meter-fill" style="width:${energyPct}%"></div></div>
        </div>
      `);
      if (snap.progress > 0.14 && snap.bossHp > 0.01) {
        const hpPct = Math.round(snap.bossHp * 100);
        badges.push(`
          <div class="status-badge boss-bar" style="border-color:#ff2e97">
            <span>THE ARCHITECT</span>
            <div class="mini-meter"><div class="mini-meter-fill" style="width:${hpPct}%"></div></div>
          </div>
        `);
      }
    }
    if (snap.eraId === 6) {
      const isRetro = snap.quantumPhase === 'retro';
      badges.push(`
        <div class="status-badge" style="border-color:${isRetro ? '#44ff77' : '#5ef2ff'};color:${isRetro ? '#44ff77' : '#5ef2ff'}">
          PHASE: ${isRetro ? '1978 1-BIT' : '2026 HYPER 3D'} [SHIFT]
        </div>
      `);
    }
    this.statusStrip.innerHTML = badges.join('');

    // Live Story Transmission Box
    if (snap.activeStory) {
      const key = `${snap.activeStory.speaker ?? ''}:${snap.activeStory.text}`;
      if (key !== this.lastStoryKey) {
        this.lastStoryKey = key;
        this.storySpeaker.textContent = snap.activeStory.speaker ? `[${snap.activeStory.speaker}]` : '>';
        this.storyText.textContent = snap.activeStory.text;
      }
      this.storyBox.classList.add('visible');
    } else {
      this.storyBox.classList.remove('visible');
    }

    // World Hint Banner
    if (snap.activeHint) {
      this.worldHint.textContent = snap.activeHint;
      this.worldHint.classList.add('visible');
    } else {
      this.worldHint.classList.remove('visible');
    }
  }
}
