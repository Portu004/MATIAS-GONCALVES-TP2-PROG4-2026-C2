import { Directive, ElementRef, HostListener, Input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appResaltarCard]',
})
export class ResaltarCardDirective {
  @Input('appResaltarCard') colorBorde = '#4cc9f0';

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
  ) {
    this.renderer.setStyle(
      this.el.nativeElement,
      'transition',
      'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
    );
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'translateY(-2px)');
    this.renderer.setStyle(
      this.el.nativeElement,
      'box-shadow',
      `0 8px 24px rgba(76, 201, 240, 0.22)`,
    );
    this.renderer.setStyle(this.el.nativeElement, 'border-color', this.colorBorde || '#4cc9f0');
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.renderer.removeStyle(this.el.nativeElement, 'transform');
    this.renderer.removeStyle(this.el.nativeElement, 'box-shadow');
    this.renderer.removeStyle(this.el.nativeElement, 'border-color');
  }
}