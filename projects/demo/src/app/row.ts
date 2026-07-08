import { AfterViewInit, Component, ElementRef, input, output, QueryList, viewChildren, ViewChildren } from "@angular/core";
import { TvNavigationService } from "tv-spatial-navigation";

@Component({
  selector: 'app-row',
  standalone: true,
  imports: [],
  template: `
    <div class="row">
      @for (n of cards(); track $index; let i = $index) {
        <div
          #item
          class="card"
          [class.focused]="nav.focusKey() === rowId() + ':' + i"
          (click)="activated.emit(label() + n)"
        >
          {{ label() }} {{ n }}
        </div>
      }
    </div>
  `,
})
export class Row implements AfterViewInit {
    rowId = input<string>('');
    label = input<string>('');
    cards= input<number[]>([]);

    activated = output<string>();
    items = viewChildren<ElementRef<HTMLElement>>('item');

    // @ViewChildren('item') items!: QueryList<ElementRef<HTMLElement>>;

    constructor(
        public nav: TvNavigationService
    ) {}

    ngAfterViewInit(): void 
    {
        Promise.resolve().then(() => {
            this.nav.registerRegion({
                id: this.rowId(),
                items: this.items().map(ref => ref.nativeElement),
                type: 'row'
            });
        });
    }
 }