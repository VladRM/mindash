export interface FrameInput {
  jumpHeld: boolean;
  jumpPressed: boolean;
  actionHeld: boolean;
  actionPressed: boolean;
  laneLeftPressed: boolean;
  laneRightPressed: boolean;
  dropCheckpointPressed: boolean;
  removeCheckpointPressed: boolean;
  togglePracticePressed: boolean;
  restartPressed: boolean;
  pausePressed: boolean;
}

export class InputManager {
  private jumpHeld = false;
  private jumpPressedQueue = false;
  private actionHeld = false;
  private actionPressedQueue = false;
  private laneLeftQueue = false;
  private laneRightQueue = false;
  private dropCpQueue = false;
  private removeCpQueue = false;
  private togglePracticeQueue = false;
  private restartQueue = false;
  private pauseQueue = false;

  private activeKeys = new Set<string>();
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.bindEvents();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('contextmenu', this.onContextMenu);
  }

  private onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    const isRepeat = this.activeKeys.has(code);
    this.activeKeys.add(code);

    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW' || code === 'Enter') {
      this.jumpHeld = true;
      if (!isRepeat) this.jumpPressedQueue = true;
    } else if (
      code === 'ShiftLeft' ||
      code === 'ShiftRight' ||
      code === 'KeyE' ||
      code === 'KeyS' ||
      code === 'ArrowDown'
    ) {
      this.actionHeld = true;
      if (!isRepeat) this.actionPressedQueue = true;
    } else if (code === 'KeyA' || code === 'ArrowLeft') {
      if (!isRepeat) this.laneLeftQueue = true;
    } else if (code === 'KeyD' || code === 'ArrowRight') {
      if (!isRepeat) this.laneRightQueue = true;
    } else if (code === 'KeyC') {
      if (!isRepeat) this.dropCpQueue = true;
    } else if (code === 'KeyX') {
      if (!isRepeat) this.removeCpQueue = true;
    } else if (code === 'KeyP') {
      if (!isRepeat) this.togglePracticeQueue = true;
    } else if (code === 'KeyR') {
      if (!isRepeat) this.restartQueue = true;
    } else if (code === 'Escape') {
      if (!isRepeat) this.pauseQueue = true;
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    const code = e.code;
    this.activeKeys.delete(code);

    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW' || code === 'Enter') {
      this.jumpHeld =
        this.activeKeys.has('Space') ||
        this.activeKeys.has('ArrowUp') ||
        this.activeKeys.has('KeyW') ||
        this.activeKeys.has('Enter');
    } else if (
      code === 'ShiftLeft' ||
      code === 'ShiftRight' ||
      code === 'KeyE' ||
      code === 'KeyS' ||
      code === 'ArrowDown'
    ) {
      this.actionHeld =
        this.activeKeys.has('ShiftLeft') ||
        this.activeKeys.has('ShiftRight') ||
        this.activeKeys.has('KeyE') ||
        this.activeKeys.has('KeyS') ||
        this.activeKeys.has('ArrowDown');
    }
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (e.button === 2) {
      this.actionHeld = true;
      this.actionPressedQueue = true;
    } else if (e.button === 0) {
      this.jumpHeld = true;
      this.jumpPressedQueue = true;
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (e.button === 2) {
      this.actionHeld = false;
    } else if (e.button === 0) {
      this.jumpHeld = false;
    }
  };

  private onBlur = (): void => {
    this.activeKeys.clear();
    this.jumpHeld = false;
    this.actionHeld = false;
  };

  public consumeFrameInput(): FrameInput {
    const frame: FrameInput = {
      jumpHeld: this.jumpHeld,
      jumpPressed: this.jumpPressedQueue,
      actionHeld: this.actionHeld,
      actionPressed: this.actionPressedQueue,
      laneLeftPressed: this.laneLeftQueue,
      laneRightPressed: this.laneRightQueue,
      dropCheckpointPressed: this.dropCpQueue,
      removeCheckpointPressed: this.removeCpQueue,
      togglePracticePressed: this.togglePracticeQueue,
      restartPressed: this.restartQueue,
      pausePressed: this.pauseQueue
    };

    this.jumpPressedQueue = false;
    this.actionPressedQueue = false;
    this.laneLeftQueue = false;
    this.laneRightQueue = false;
    this.dropCpQueue = false;
    this.removeCpQueue = false;
    this.togglePracticeQueue = false;
    this.restartQueue = false;
    this.pauseQueue = false;

    return frame;
  }

  public clearQueues(): void {
    this.jumpPressedQueue = false;
    this.actionPressedQueue = false;
    this.laneLeftQueue = false;
    this.laneRightQueue = false;
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
  }
}
