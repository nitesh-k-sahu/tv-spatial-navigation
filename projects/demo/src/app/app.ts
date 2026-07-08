import {Component, signal } from '@angular/core';
import { Row } from './row';
import { Sidebar } from './sidebar';
import { TvNavigationService } from 'tv-spatial-navigation';

@Component({
  selector: 'app-root',
  imports: [Row, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
 lastActivated = signal('none'); 
 hideB = signal(false);

 constructor(nav : TvNavigationService){
  nav.setEnabled(true);
 }
}