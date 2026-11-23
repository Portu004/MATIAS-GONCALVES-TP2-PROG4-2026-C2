import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: 'img[appImagenFallback]',
})
export class ImagenFallbackDirective {
  private readonly defaultFallback = '/android-chrome-192x192.png';
  private fallbackAplicado = false;

  @Input() appImagenFallback = '';

  constructor(private el: ElementRef<HTMLImageElement>) {}

  @HostListener('error')
  onError(): void {
    if (this.fallbackAplicado) return;
    this.fallbackAplicado = true;

    const fallback = this.appImagenFallback?.trim() || this.defaultFallback;
    this.el.nativeElement.src = fallback;
  }
}