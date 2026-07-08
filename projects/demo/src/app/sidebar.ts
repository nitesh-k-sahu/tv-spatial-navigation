import { AfterViewInit, Component, ElementRef, viewChildren } from "@angular/core";
import { TvNavigationService } from "tv-spatial-navigation";


@Component({
    selector: 'app-sidebar',
    imports: [],
    template: `
    <nav class="sidebar" >
    @for (label of menu; track $index; let i = $index) {
    <div #item class="menu-item" [class.focused]="nav.focusKey() === 'sidebar:' + i">
    {{label}}
    </div>
    }
    </nav>
    `,
})
export class Sidebar implements AfterViewInit {
    menu = ['Home', 'Search', 'Movies', 'Settings'];
    items = viewChildren<ElementRef<HTMLElement>>('item');

    constructor(
        public nav: TvNavigationService
    ){}

    ngAfterViewInit(): void {
        Promise.resolve().then(()=> {
            this.nav.registerRegion({
                id: 'sidebar',
                type: 'sidebar',
                items: this.items().map(ref => ref.nativeElement),
            });
        });
    }
}