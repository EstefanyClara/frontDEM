import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LoadingComponent } from '../loading/loading.component';
import { environment } from '../../envairoment';


import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    standalone: true,
    imports: [LoadingComponent,ReactiveFormsModule, FormsModule, NgIf, RouterModule],
    styleUrls: ['./login.component.css']
})
export class LoginComponent {
    username: string = 'eclara';
    password: string = '123456';
    message: string = '';
    localStorage: any;
    isLoading = false;
    url = environment.apiUrl; // URL de la API desde el archivo de entorno
    constructor(private authService: AuthService, private router: Router) {

        this.authService.loading$.subscribe(loading => {
            this.isLoading = loading;
        });
    }
    /*login() {
        const loginData = {
            username: this.username,
            password: this.password
        };
        this.authService.loadingSubject.next(true);
        
        fetch(this.url+'/auth/login', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData) 
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error en la autenticación');
            }
            return response.json(); 
        })
        .then(data => {
            this.authService.loadingSubject.next(false);
            localStorage.setItem('token', data.token);
            console.log('Inicio de sesión exitoso');
            this.router.navigate(['/novedades']);
        })
        .catch(error => {
            this.authService.loadingSubject.next(false);
            if (error.message === 'Error en la autenticación') {
                this.message = 'Credenciales incorrectas. Inténtalo de nuevo.';
            } else {
                this.message = 'Ocurrió un error. Por favor, intenta más tarde.';
            }
        });
    }
}*/
        login() {
            this.authService.loadingSubject.next(true);

            // Simulamos un pequeño retraso de red para ver el componente de carga
            setTimeout(() => {
                // Validamos localmente
                if (this.username === 'eclara' && this.password === '123456') {
                    
                    // Simulamos los datos que devolvería tu API
                    const fakeData = {
                        token: 'token-falso-de-prueba-12345'
                    };

                    this.authService.loadingSubject.next(false);
                    localStorage.setItem('token', fakeData.token);
                    
                    console.log('Inicio de sesión exitoso (MODO PRUEBA)');
                    this.router.navigate(['/novedades']);
                    
                } else {
                    // Si los datos no coinciden
                    this.authService.loadingSubject.next(false);
                    this.message = 'Credenciales incorrectas. Inténtalo de nuevo.';
                }
            }, 1000); // 1 segundo de espera
        }
    }