/**
 * InputManager2D.ts
 * Unified 2D Input controller supporting Keyboard (WASD/Arrows), Virtual Joystick, and Touch.
 */

export class InputManager2D {
  private keys: Record<string, boolean> = {};
  private virtualJoystickVector: { x: number; y: number } = { x: 0, y: 0 };
  private virtualIsRunning: boolean = false;
  private isMovementLocked: boolean = false;

  constructor() {
    this.setupListeners();
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.isMovementLocked || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    this.keys[e.code] = true;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys[e.code] = false;
  };

  private handleBlur = (): void => {
    this.clearMovement();
  };

  private setupListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
  }

  private clearMovement(): void {
    this.keys = {};
    this.virtualJoystickVector = { x: 0, y: 0 };
    this.virtualIsRunning = false;
  }

  public setMovementLocked(locked: boolean): void {
    if (locked !== this.isMovementLocked) this.clearMovement();
    this.isMovementLocked = locked;
  }

  public setVirtualJoystick(vector: { x: number; y: number }, isRunning: boolean): void {
    if (this.isMovementLocked) return;
    this.virtualJoystickVector = vector;
    this.virtualIsRunning = isRunning;
  }

  public getMovementVector(): { dx: number; dy: number; isRunning: boolean } {
    if (this.isMovementLocked) {
      return { dx: 0, dy: 0, isRunning: false };
    }

    let dx = 0;
    let dy = 0;

    // Keyboard Input
    if (this.keys['KeyW'] || this.keys['ArrowUp']) dy -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) dy += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) dx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) dx += 1;

    // Normalize diagonal keyboard speed
    const len = Math.hypot(dx, dy);
    if (len > 0.05) {
      dx /= len;
      dy /= len;
    }

    // Blend with Virtual Mobile Joystick if active
    const joyLen = Math.hypot(this.virtualJoystickVector.x, this.virtualJoystickVector.y);
    if (joyLen > 0.05) {
      dx = this.virtualJoystickVector.x;
      dy = this.virtualJoystickVector.y;
    }

    const isRunning = (!!this.keys['ShiftLeft'] || !!this.keys['ShiftRight'] || !!this.keys['KeyQ']) || this.virtualIsRunning;

    return { dx, dy, isRunning };
  }

  public isActionPressed(): boolean {
    return !!this.keys['Space'] || !!this.keys['KeyE'];
  }
}
