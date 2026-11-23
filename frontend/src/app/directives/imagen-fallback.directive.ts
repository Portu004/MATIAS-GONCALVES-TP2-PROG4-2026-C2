import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: 'img[appImagenFallback]',
})
export class ImagenFallbackDirective {
  @Input() appImagenFallback = '/android-chrome-192x192.png';

  constructor(private el: ElementRef<HTMLImageElement>) {}

  @HostListener('error')
  onError(): void {
    const img = this.el.nativeElement;
    if (img.src !== this.appImagenFallback) {
      img.src = this.appImagenFallback;
    }
  }
}