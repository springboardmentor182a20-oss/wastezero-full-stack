import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

interface Feature {
  id: number;
  title: string;
  description: string;
  flipped?: boolean;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  aboutTitle = 'About SkillBridge';
  aboutText = `SkillBridge connects passionate volunteers with NGOs and social causes.
We make it easy to discover opportunities, match skills to needs and manage applications — all in one place.`;

  features : Feature[] = [
    { id: 1, title: 'Browse Opportunities', description: 'Search & filter by cause, skill & location.' },
    { id: 2, title: 'Post Opportunities', description: 'NGOs can post openings and requirements.' },
    { id: 3, title: 'Skill-based Matching', description: 'Match volunteers by skills & availability.' },
    { id: 4, title: 'Profile Management', description: 'Build skill profiles and portfolios.' },
    { id: 5, title: 'Application Tracking', description: 'Track application status and history.' },
    { id: 6, title: 'Communication Portal', description: 'Direct messages between NGOs and volunteers.' }
  ];

  contact = {
    email: 'contact@skillbridge.org',
    phone: '+91 98765 43210',
    address: 'SkillBridge, 123 Civic St., Boston'
  };

  constructor(private router: Router) {}

  // Navigation methods
  navigateToLogin() {
    console.log('Login button clicked!');
    try {
      this.router.navigate(['/login']);
      console.log('Navigation to login attempted');
    } catch (error) {
      console.error('Navigation error:', error);
    }
  }

  navigateToRegister() {
    console.log('Register button clicked!');
    try {
      this.router.navigate(['/register']);
      console.log('Navigation to register attempted');
    } catch (error) {
      console.error('Navigation error:', error);
    }
  }

  // Toggle a single card's flipped state
  toggleFlip(f: Feature) {
    f.flipped = !f.flipped;
  }

  // Close (unflip) a card
  close(f: Feature) {
    f.flipped = false;
  }

  // Optional helpful trackBy
  trackById(index: number, item: Feature) {
    return item.id;
  }

  testimonials = [
    { name: 'Alice Johnson', quote: 'SkillBridge helped me find the perfect NGO to volunteer at. It changed my life!' },
    { name: 'David Kim', quote: 'As an NGO, we received so many passionate volunteers thanks to SkillBridge.' },
    { name: 'Maria Lopez', quote: 'The platform is easy to use and matches skills with the right opportunities.' },
    { name: 'Ravi Sharma', quote: 'Through SkillBridge, I connected with an NGO and gained amazing experience.' }
  ];

  currentIndex = 0;

  next() {
    if (this.currentIndex + 2 < this.testimonials.length) {
      this.currentIndex += 2;
    }
  }

  prev() {
    if (this.currentIndex - 2 >= 0) {
      this.currentIndex -= 2;
    }
  }
}

