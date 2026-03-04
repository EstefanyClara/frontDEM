import { Injectable, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../envairoment';
export interface User {
  id: number;
  username: string;
  email: string;
}
@Injectable({
  providedIn: 'root'
})
export class AuthService implements OnInit {
  private logoutTimer: any;
  message: string = '';
  private readonly SESSION_TIMEOUT = 30 * 60 * 1000; // 15 minutos
  public loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();
  constructor(private http: HttpClient, private router: Router) { }


  ngOnInit() {
    this.startSessionTimer();
  }

  startSessionTimer() {
    this.clearSessionTimer();
    console.log('⏳ Temporizador de sesión iniciado');
    this.logoutTimer = setTimeout(() => {
      console.log('⏰ Tiempo agotado, cerrando sesión...');
      this.logout();

    }, this.SESSION_TIMEOUT);
  }

  clearSessionTimer() {
    if (this.logoutTimer) {
      clearTimeout(this.logoutTimer);
    }
  }

  private apiUrl = environment.apiUrl; // Cambia esto si es necesario

  register(user: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, { user });
  }

  createNovedad(novedad: any): Observable<any> {
    return this.http.post(this.apiUrl, novedad);
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { username, password });
  }



  resetPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/reset-password`, { email });
  }
  resetPasswordDefault(email: string): Observable<any> {
    console.log('🔄 Restableciendo contraseña por defecto...' + email);
    // Using the existing reset-password endpoint as a temporary solution
    return this.http.post(`${this.apiUrl}/auth/reset-password/${email}`, {});
  }
  newPassword(token: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/new-password`, { token, password });
  }


  // Método para obtener el usuario logueado
  getLoggedUser(): User | null {
    const token = localStorage.getItem('token');
    console.log('AuthService: Retrieving token from localStorage:', token);

    if (token && token.split('.').length === 3) {
      try {
        const decoded: User = jwtDecode(token); // Decodificar el token
        console.log('AuthService: Token decoded successfully:', decoded);
        return decoded; // Devuelve el payload del token
      } catch (error) {
        console.error('AuthService: Error decoding token:', error);
        return null;
      }
    } else {
      console.log('AuthService: Token is invalid (null or not 3 parts).');
    }
    return null; // No hay usuario logueado
  }
  logout() {
    console.log('🔴 Cerrando sesión...');
    localStorage.removeItem('token'); // Eliminar el token del almacenamiento local
    localStorage.removeItem('user'); // Eliminar el usuario del almacenamiento local
    this.router.navigate(['/login']);
  }
  getUsers(): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiUrl}/auth/getUsers`, {});
  }
  createUser(user: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/register`, { user });
  }

  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }



  updateUser(id: number, user: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/update-user/${id}`, { user });
  }

  deleteUser(id: number): Observable<any> {
    return this.http.post<any[]>(`${this.apiUrl}/auth/delete-user`, { id });
  }

}