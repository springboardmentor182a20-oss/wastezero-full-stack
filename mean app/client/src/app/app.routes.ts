// import { Routes } from '@angular/router';

// import { Login } from './pages/login/login';
// //import { LoginComponent } from './pages/login/login';
// import { Register } from './pages/register/register';

// export const routes: Routes = [
//   { path: '', redirectTo: 'login', pathMatch: 'full' },
//   { path: 'login', component: Login },
//   { path: 'register/:role', component: Register }
// ];
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login').then(m => m.Login)
  },
  {
    path: 'register/:role',
    loadComponent: () =>
      import('./pages/register/register').then(m => m.Register)
  }
];