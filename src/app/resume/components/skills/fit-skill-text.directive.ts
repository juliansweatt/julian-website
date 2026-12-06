import { AfterViewInit, Directive, ElementRef, OnDestroy } from '@angular/core';

@Directive({
  standalone: false,
  selector: '[appFitSkillText]'
})
export class FitSkillTextDirective implements AfterViewInit, OnDestroy {
  private observer?: ResizeObserver;
  private frame = 0;
  private destroyed = false;

  constructor(private element: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    const container = this.element.nativeElement;
    this.observer = new ResizeObserver(() => this.scheduleFit());
    this.observer.observe(container);
    // Font metrics can change after the first layout when Roboto finishes loading.
    void document.fonts.ready.then(() => this.scheduleFit());
    this.scheduleFit();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.observer?.disconnect();
    cancelAnimationFrame(this.frame);
  }

  private scheduleFit(): void {
    if (this.destroyed) {
      return;
    }
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.fit());
  }

  private fit(): void {
    const container = this.element.nativeElement;
    const label = container.firstElementChild as HTMLElement;
    const style = getComputedStyle(container);
    const box = container.getBoundingClientRect();
    const width = box.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = box.height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    if (!label || width <= 0 || height <= 0) {
      return;
    }

    // Search actual rendered text, including wrapping, rather than estimating by name length.
    const range = document.createRange();
    range.selectNodeContents(label);
    const fits = (): boolean => Array.from(range.getClientRects()).every(rect =>
      rect.left >= box.left + parseFloat(style.paddingLeft) &&
      rect.right <= box.right - parseFloat(style.paddingRight) &&
      rect.top >= box.top + parseFloat(style.paddingTop) &&
      rect.bottom <= box.bottom - parseFloat(style.paddingBottom));
    let smallest = 0.1;
    let largest = height * 2;
    while (largest - smallest > 0.1) {
      const size = (smallest + largest) / 2;
      label.style.fontSize = `${size}px`;
      if (label.getBoundingClientRect().height <= height && fits()) {
        smallest = size;
      } else {
        largest = size;
      }
    }
    label.style.fontSize = `${Math.max(0.1, smallest - 0.1)}px`;
  }
}
