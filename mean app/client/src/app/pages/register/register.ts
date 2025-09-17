// import { Component } from '@angular/core';
// import { ActivatedRoute } from '@angular/router';

// @Component({
//   selector: 'app-register',
//   standalone: true,
//   templateUrl: './register.html',
//   styleUrls: ['./register.css']
// })
// export class Register{
//   role: string = '';

//   constructor(private route: ActivatedRoute) {
//     this.role = this.route.snapshot.paramMap.get('role') || '';
//   }
// }
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common'; // <-- Add this

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule], // <-- Add this
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {
  role: string = '';

  constructor(private route: ActivatedRoute) {
    this.role = this.route.snapshot.paramMap.get('role') || '';
  }
}