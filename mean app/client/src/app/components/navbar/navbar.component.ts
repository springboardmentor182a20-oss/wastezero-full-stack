import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  constructor(private router: Router) {}

  goLogin(): void {
    console.log('Navbar: goLogin clicked');
    this.router.navigate(['/login']).catch(err => console.error('Navigation error', err));
  }

  goRegister(): void {
    console.log('Navbar: goRegister clicked');
    this.router.navigate(['/register']).catch(err => console.error('Navigation error', err));
  }
}



