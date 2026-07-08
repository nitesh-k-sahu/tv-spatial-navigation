import { Injectable, OnDestroy, signal } from '@angular/core';

export type NavKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Enter';
export type Edge = 'top' | 'bottom' | 'left' | 'right';

export interface Region {
  id: string;
  items: HTMLElement[];
  type: 'row' | 'sidebar';
}

@Injectable({ providedIn: 'root' })
export class TvNavigationService implements OnDestroy {
  private registry = new Map<string, HTMLElement>();
  private regionLastFocusIndex = new Map<string, number>();

  private regions = new Map<string, Region>();
  private activeRegionId: string | null = null;
  private focusedIndex = 0;

  private _focusKey = signal<string | null>(null);
  public readonly focusKey = this._focusKey.asReadonly();

  private readonly NAV_KEYS: NavKey[] = [
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Enter',
  ];
  private boundHandler = this.handleKeyDown.bind(this);

  private zone: 'content' | 'sidebar' = 'content';
  private sidebarRegionId: string | null = null;
  private lastContentFocus: { regionId: string; index: number } | null = null;

  private enabled: boolean;
  private scrollEnabled = true;
  public scrollBehavior: ScrollBehavior = 'smooth';
  private boundrySeq = 0;

  private _boundry = signal<{ edge: Edge; seq: number } | null>(null);
  public readonly boundry = this._boundry.asReadonly();

  constructor() {
    this.enabled = this.isTV();

    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', this.boundHandler);
    }
  }

  ngOnDestroy(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.boundHandler);
    }
  }

  register(key: string, element: HTMLElement): void {
    this.registry.set(key, element);
  }
  unregister(key: string): void {
    this.registry.delete(key);
  }

  registerRegion(region: Region): void {
    this.regions.set(region.id, region);

    if (region.type === 'sidebar') {
      this.sidebarRegionId = region.id;
      return;
    }

    if (this.activeRegionId === null && region.items.length > 0) {
      this.activeRegionId = region.id;
      this.focusedIndex = 0;
      this.emitFocus();
    }
  }

  isTV(): boolean {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent.toLowerCase();
    return /smart-?tv|tizen|web0?s|netcast|viera|hbbtv|appletv|googletv|android\s?tv|aft|bravia|crkey|roku|philipstv|inettv/.test(
      ua,
    );
  }

  setEnabled(value: boolean): void {
    this.enabled = value;
  }
  isEnabled(): boolean {
    return this.enabled;
  }

  setScrollEnabled(value: boolean): void {
    this.scrollEnabled = value;
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (!this.enabled) return;

    const key = event.key as NavKey;
    if (!this.NAV_KEYS.includes(key)) return;
    event.preventDefault();

    switch (key) {
      case 'ArrowLeft':
        this.moveHorizontal('left');
        break;
      case 'ArrowRight':
        this.moveHorizontal('right');
        break;
      case 'ArrowDown':
        this.moveVertical('down');
        break;
      case 'ArrowUp':
        this.moveVertical('up');
        break;
      case 'Enter':
        this.activateFocused();
        break;
    }
  }

  private moveHorizontal(direction: 'left' | 'right'): void {
    if (this.zone === 'sidebar') {
      if (direction === 'right') this.switchToContent();
      else this.hitBoundry('left');
      return;
    }

    if (this.activeRegionId === null) return;
    const region = this.regions.get(this.activeRegionId);
    if (!region || region.items.length === 0) return;

    if (direction === 'left' && this.focusedIndex === 0) {
      if (this.sidebarRegionId !== null) this.switchToSidebar();
      else this.hitBoundry('left');
      return;
    }

    const lastIndex = region.items.length - 1;
    const newIndex =
      direction === 'left'
        ? Math.max(0, this.focusedIndex - 1)
        : Math.min(lastIndex, this.focusedIndex + 1);

    if (newIndex !== this.focusedIndex) {
      this.focusedIndex = newIndex;
      this.emitFocus();
    } else {
      this.hitBoundry(direction);
    }
  }

  private moveVertical(direction: 'up' | 'down'): void {
    if (this.zone === 'sidebar') {
      this.moveWithinSidebar(direction);
      return;
    }
    const sortedIds = this.getSortedRegionIds();
    if (sortedIds.length === 0) return;

    const currentId = this.activeRegionId ?? sortedIds[0];
    const currentIdx = sortedIds.indexOf(currentId);

    const nextIdx =
      direction === 'up'
        ? Math.max(0, currentIdx - 1)
        : Math.min(sortedIds.length - 1, currentIdx + 1);

    if (nextIdx === currentIdx) {
      this.hitBoundry(direction === 'up' ? 'top' : 'bottom');
      return;
    }

    this.regionLastFocusIndex.set(currentId, this.focusedIndex);

    const nextId = sortedIds[nextIdx];
    const nextRegion = this.regions.get(nextId);
    if (!nextRegion) return;
    const savedIndex = this.regionLastFocusIndex.get(nextId) ?? 0;
    this.activeRegionId = nextId;
    this.focusedIndex = Math.min(savedIndex, nextRegion.items.length - 1);
    this.emitFocus();
  }

  private activateFocused(): void {
    // if(this.activeRegionId === null) return;
    // const region = this.regions.get(this.activeRegionId);
    // if(!region) return;

    const el = this.getFocusedElement();
    if (el) el.click();
  }

  private getSortedRegionIds(): string[] {
    return Array.from(this.regions.entries())
      .filter((entry) => entry[1].type !== 'sidebar' && this.isRegionVisible(entry[1]))
      .sort(
        (a, b) =>
          a[1].items[0].getBoundingClientRect().top - b[1].items[0].getBoundingClientRect().top,
      )
      .map((entry) => entry[0]);
  }

  private moveWithinSidebar(direction: 'up' | 'down'): void {
    if (this.sidebarRegionId === null) return;

    const sidebar = this.regions.get(this.sidebarRegionId);
    if (!sidebar || sidebar.items.length === 0) return;

    const lastIndex = sidebar.items.length - 1;
    const newIndex =
      direction === 'up'
        ? Math.max(0, this.focusedIndex - 1)
        : Math.min(lastIndex, this.focusedIndex + 1);

    if (newIndex !== this.focusedIndex) {
      this.focusedIndex = newIndex;
      this.emitFocus();
    } else {
      this.hitBoundry(direction === 'up' ? 'top' : 'bottom');
    }
  }

  private switchToSidebar(): void {
    if (this.sidebarRegionId === null) return;

    if (this.activeRegionId !== null) {
      this.lastContentFocus = { regionId: this.activeRegionId, index: this.focusedIndex };
    }

    this.zone = 'sidebar';
    this.activeRegionId = this.sidebarRegionId;
    this.focusedIndex = this.regionLastFocusIndex.get(this.sidebarRegionId) ?? 0;
    this.emitFocus();
  }

  private switchToContent(): void {
    if (this.sidebarRegionId !== null) {
      this.regionLastFocusIndex.set(this.sidebarRegionId, this.focusedIndex);
    }
    this.zone = 'content';

    if (this.lastContentFocus && this.regions.has(this.lastContentFocus.regionId)) {
      const region = this.regions.get(this.lastContentFocus.regionId)!;
      this.activeRegionId = this.lastContentFocus.regionId;
      this.focusedIndex = Math.min(this.lastContentFocus.index, region.items.length - 1);
    } else {
      const contentIds = this.getSortedRegionIds();
      if (contentIds.length === 0) return;
      this.activeRegionId = contentIds[0];
      this.focusedIndex = 0;
    }
    this.emitFocus();
  }

  private isRegionVisible(region: Region): boolean {
    if (region.items.length === 0) return false;
    const el = region.items[0];
    const rect = el.getBoundingClientRect();
    if(rect.width === 0 || rect.height === 0) return false;
    return getComputedStyle(el).visibility !== 'hidden';
  }

  private getFocusedElement(): HTMLElement | null {
    if (this.activeRegionId === null) return null;
    const region = this.regions.get(this.activeRegionId);
    return region?.items[this.focusedIndex] ?? null;
  }

  private hitBoundry(edge: Edge): void {
    this._boundry.set({ edge, seq: ++this.boundrySeq });
  }

  private emitFocus(): void {
    this._focusKey.set(`${this.activeRegionId}:${this.focusedIndex}`);
    this.scrollFocusedIntoView();
  }

  private scrollFocusedIntoView(): void {
    if (!this.scrollEnabled) return;
    const el = this.getFocusedElement();
    if (!el) return;
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: this.scrollBehavior });
  }
}
