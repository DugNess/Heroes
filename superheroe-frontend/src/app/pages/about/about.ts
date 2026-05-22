import { Component } from '@angular/core';

@Component({
  selector: 'app-about',
  standalone: true,
  template: `<div style="padding: 40px; text-align: center;">
    <h2>Acerca de SuperHero App</h2>
    <p>Este proyecto es un frontend en Angular 17+ que se conecta a un backend en Node.js/Express.</p>
  </div>`
})
export class About {}
