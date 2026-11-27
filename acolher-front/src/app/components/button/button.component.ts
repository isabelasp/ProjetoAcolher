import { Component, EventEmitter, Input, Output } from '@angular/core';

export type ButtonVariant = 'primary';
export type ButtonType = 'button' | 'submit' | 'reset';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [],
  templateUrl: './button.component.html',
  styleUrl: './button.component.css',
})
export class ButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() type: ButtonType = 'button';
  @Input() disabled = false;

  @Output() pressed = new EventEmitter<Event>();

  protected handleClick(event: Event): void {
    if (this.disabled) {
      return;
    }

    this.pressed.emit(event);
  }
}
