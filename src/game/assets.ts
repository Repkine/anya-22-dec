const ASSET_VER = 'v3';

class AssetManager {
  private cache = new Map<string, HTMLImageElement | null>();
  private failedAt = new Map<string, number>();
  smoothArt = true;

  get(name: string): HTMLImageElement | null {
    if (this.cache.has(name)) {
      const img = this.cache.get(name) ?? null;
      if (img !== null) {
        return img.complete && img.naturalWidth > 0 ? img : null;
      }
      const at = this.failedAt.get(name) ?? 0;
      if (performance.now() - at < 4000) {
        return null;
      }
      this.cache.delete(name);
      this.failedAt.delete(name);
    }
    const preferJpg = name.startsWith('bg_') || name.startsWith('cg_');
    const primaryExt = preferJpg ? 'jpg' : 'png';
    const fallbackExt = preferJpg ? 'png' : 'jpg';
    const img = new Image();
    this.cache.set(name, img);
    let triedFallback = false;
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    };
    img.onerror = () => {
      if (!triedFallback) {
        triedFallback = true;
        img.src = `./assets/${name}.${fallbackExt}?v=${ASSET_VER}`;
      } else {
        this.cache.set(name, null);
        this.failedAt.set(name, performance.now());
      }
    };
    img.src = `./assets/${name}.${primaryExt}?v=${ASSET_VER}`;
    return null;
  }

  preload(names: string[]): void {
    for (const n of names) {
      this.get(n);
    }
  }
}

export const assets = new AssetManager();
