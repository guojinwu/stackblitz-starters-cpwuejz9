import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'sdf-select',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dropdown.component.html',
})
export class DropdownComponent<T = string> {
  @Input() label = 'Select';
  @Input() options: T[] = [];
  @Output() select = new EventEmitter<T>();

  isOpen = false;
  selectedValue?: T;

  toggle() {
    this.isOpen = !this.isOpen;
  }

  choose(value: T) {
    this.selectedValue = value;
    this.isOpen = false;
    this.select.emit(value);
  }
}
