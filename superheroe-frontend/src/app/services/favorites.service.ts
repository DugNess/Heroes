import { Injectable, inject } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
private http = inject(HttpClient);
private apiUrl = '/api';

getFavorites(): Observable<any[]> {
const token = localStorage.getItem('token');
if (!token || token === '') {
throw new Error('No se encontró el token de autenticación'); 
}
const headers = new HttpHeaders({
'Authorization': `Bearer ${token}`
});
return this.http.get<any[]>(`${this.apiUrl}/heroes/favorites`, { headers });
}

addFavorite(heroeId: number): Observable<any> {
const token = localStorage.getItem('token');
if (!token || token === '') {
throw new Error('No se encontró el token de autenticación'); 
}
const headers = new HttpHeaders({
'Authorization': `Bearer ${token}`
});
return this.http.post(`${this.apiUrl}/heroes/favorites`, { heroId: heroeId }, { headers });
}

removeFavorite(heroeId: number): Observable<any> {
const token = localStorage.getItem('token');
if (!token || token === '') {
throw new Error('No se encontró el token de autenticación'); 
}
const headers = new HttpHeaders({
'Authorization': `Bearer ${token}`
});
return this.http.delete(`${this.apiUrl}/heroes/favorites/${heroeId}`, { headers });
}
}
