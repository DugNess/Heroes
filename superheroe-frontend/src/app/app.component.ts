import { Component, signal,inject } from '@angular/core';
import { RouterOutlet,RouterLink,Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';
import { NotifyService } from './services/notify.service';

@Component({
selector: 'app-root',
standalone: true,
imports: [CommonModule, RouterOutlet, RouterLink], 
templateUrl: './app.component.html',
styleUrl: './app.component.scss'
})
export class AppComponent {
protected readonly title = signal('superheroes App');
// Inyectamos el servicio
authService = inject(AuthService);
private router = inject(Router);
public notify = inject(NotifyService);

isLoggedIn: boolean = false; 

constructor() {
// Aquí podrías verificar si hay un token en el localStorage al iniciar
this.isLoggedIn = !!localStorage.getItem('token');
}

logout() {
localStorage.removeItem('token');
this.isLoggedIn = false;
// Redirigir al login
this.authService.logout();
this.router.navigate(['/login']);
}

}
