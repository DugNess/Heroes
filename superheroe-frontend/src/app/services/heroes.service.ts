import { Injectable } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Heroe {
id?: number;
nombre: string;
poder: string;
fortaleza: string;
resistencia: string;
debilidad: string;
imagen_url: string;
esFavorito?: boolean; 
}

@Injectable({
providedIn: 'root'
})
export class HeroesService {
private readonly API_URL = '/api'; 

constructor(private http: HttpClient) { }

getCatalog(): Observable<Heroe[]> {
return this.http.get<Heroe[]>(`${this.API_URL}/heroes/catalog`);
}

addFavorite(heroId: number): Observable<any> {
const token = localStorage.getItem('token');
if (!token || token === '') {
throw new Error('No se encontró el token de autenticación');
}
const headers = new HttpHeaders({
'Authorization': `Bearer ${token}`
});
return this.http.post(`${this.API_URL}/heroes/favorites`, { heroId }, { headers });
}

createHero(hero: { nombre: string, poder: string,fortaleza:string,resistencia:string, debilidad:string, imagen_url: string }): Observable<any> {
if (!hero.nombre || !hero.poder || !hero.fortaleza || !hero.resistencia || !hero.debilidad || !hero.imagen_url) {
throw new Error('Todos los campos del héroe son obligatorios');
}

const token = localStorage.getItem('token');
if (!token || token === '') {
throw new Error('No se encontró el token de autenticación');
}

const headers = new HttpHeaders({
'Authorization': `Bearer ${token}`
});

return this.http.post(`${this.API_URL}/heroes`, hero, { headers });
}
}
