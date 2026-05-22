import { Component, OnInit,ChangeDetectorRef ,inject} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

//Servicios
import { HeroesService, Heroe } from '../../services/heroes.service';
import { AuthService } from '../../services/auth.service';
import { NotifyService } from '../../services/notify.service';
import { FavoritesService } from '../../services/favorites.service';

@Component({
selector: 'app-catalog',
standalone: true,
imports: [CommonModule], 
templateUrl: './catalog.component.html',
styleUrl: './catalog.component.scss',
})
export class CatalogComponent implements OnInit {
private authService = inject(AuthService);
private router = inject(Router);
private notify = inject(NotifyService);
private favService = inject(FavoritesService);

heroes: Heroe[] = [];
loading: boolean = true;

constructor(private heroesService: HeroesService, private cdr: ChangeDetectorRef) { }

ngOnInit(): void {
this.loadHeroes(); 
}

loadHeroes() {
this.loading = true;
this.heroesService.getCatalog().subscribe({
next: (data:any) => { 
this.heroes = data;
this.loading = false;
this.cdr.detectChanges();
},
error: (err:any) => {
console.error('Error:', err);
this.loading = false;
this.cdr.detectChanges();
}
});
}

toggleFavorite(heroe: any) {
if (heroe.esFavorito) {
this.favService.removeFavorite(heroe.id).subscribe({
next: () => {
heroe.esFavorito = false;
this.notify.show('Eliminado de favoritos', 'info');
this.cdr.detectChanges();
}
});
} else {
this.favService.addFavorite(heroe.id).subscribe({
next: () => {
heroe.esFavorito = true;
this.notify.show('¡Añadido! ❤️', 'success');
this.cdr.detectChanges();
}
});
}
}

addToFavorites(heroes: any) {
if (!this.authService.isLoggedIn()) {
this.notify.show('¡ALTO AHÍ! Inicia sesión primero 🔒', 'info');
return;
}

this.heroesService.addFavorite(heroes.id).subscribe({
next: () => {
const index = this.heroes.findIndex(h => h.id === heroes.id);
if (index !== -1) {
this.heroes[index] = { 
...this.heroes[index], 
esFavorito: true 
};
}

this.notify.show(`${heroes.nombre} añadido a tus favoritos ❤️`, 'success');
heroes.esFavorito = true;
this.cdr.detectChanges(); 

},
error: (err:any) => {
if(err.status === 401 ){
this.notify.show('Tu sesión ha expirado. Por favor, inicia sesión de nuevo 🔒', 'error');
this.authService.logout();
this.router.navigate(['/login']);
}
else if (err.status === 400) {
this.notify.show(`${heroes.nombre} ya está en tus favoritos ❗`, 'info');
}
else
{
this.notify.show('Error al añadir a favoritos ❌', 'error');
console.error('Error al añadir a favoritos:', err);
} 
}
});

}
}
