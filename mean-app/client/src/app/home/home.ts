// home.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ChatMessage {
  message: string;
  avatar: string;
}

export interface Opportunity {
  title: string;
  organization: string;
  location: string;
  type: string;
  duration: string;
  timeframe: string;
  description: string;
  skills: string[];
  buttonText: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class HomeComponent {
  
  // Statistics data
  volunteers: string = '2.1k';
  ngos: string = '340';
  opportunities: string = '1.2k';
  
  // Chat messages for live preview
  chatMessages: ChatMessage[] = [
    {
      message: "Hi! I can help with React and accessibility.",
      avatar: 'assets/avatar1.png'
    },
    {
      message: "Great! We need UI improvements for our education portal.",
      avatar: 'assets/avatar2.png'
    },
    {
      message: "Let's schedule a quick call and start this weekend.",
      avatar: 'assets/avatar3.png'
    }
  ];

  // Featured opportunities data
  featuredOpportunities: Opportunity[] = [
    {
      title: 'Frontend Developer (React)',
      organization: 'Code4Change',
      location: 'Remote',
      type: 'Remote',
      duration: '6-10 hrs/week',
      timeframe: 'Project-based',
      description: 'Build accessible UI for an education initiative. Collaborate with designers to ship meaningful features.',
      skills: ['JavaScript', 'React', 'UI'],
      buttonText: 'Apply'
    },
    {
      title: 'Graphic Designer',
      organization: 'HealthFirst',
      location: 'Delhi, IN',
      type: 'Hybrid',
      duration: 'Project-based',
      timeframe: 'Project-based',
      description: 'Design campaign assets for a maternal health awareness drive across social channels and print.',
      skills: ['Figma', 'Branding'],
      buttonText: 'Apply'
    },
    {
      title: 'Data Analyst',
      organization: 'WaterAid',
      location: 'Bengaluru, IN',
      type: 'On-site',
      duration: '10-15 hrs/week',
      timeframe: 'Long-term',
      description: 'Analyze community water quality data and produce dashboards to inform local interventions.',
      skills: ['Python', 'SQL', 'DataViz'],
      buttonText: 'Apply'
    },
    {
      title: 'Social Media Strategist',
      organization: 'GreenEarth',
      location: 'Remote',
      type: 'Remote',
      duration: '5-8 hrs/week',
      timeframe: 'Ongoing',
      description: 'Plan and schedule content to grow volunteer engagement for tree plantation drives.',
      skills: ['Content', 'SEO'],
      buttonText: 'Apply'
    }
  ];

  // Platform modules
  modules: Module[] = [
    {
      id: 'module-a',
      title: 'User Management',
      description: 'Volunteers and NGOs can sign up, build rich profiles, and manage roles and preferences.',
      icon: '👥'
    },
    {
      id: 'module-b',
      title: 'Opportunity Management',
      description: 'NGOs post roles categorized by skills, time commitment, and location with simple workflows.',
      icon: '🏷️'
    },
    {
      id: 'module-c',
      title: 'Matching & Communication',
      description: 'Smart suggestions and an in-app chat help volunteers and NGOs collaborate quickly.',
      icon: '💬'
    }
  ];

  // Event handlers
  onApply(opportunity: Opportunity): void {
    console.log('Applying for:', opportunity.title);
    // Add your application logic here
  }

  onSave(opportunity: Opportunity): void {
    console.log('Saving opportunity:', opportunity.title);
    // Add your save logic here
  }

  onFindOpportunities(): void {
    console.log('Finding opportunities...');
    // Navigate to opportunities page
  }

  onPostOpportunity(): void {
    console.log('Posting opportunity...');
    // Navigate to post opportunity page
  }

  onCreateProfile(): void {
    console.log('Creating profile...');
    // Navigate to profile creation page
  }

  onSignIn(): void {
    console.log('Signing in...');
    // Navigate to sign in page
  }

  onGetStarted(): void {
    console.log('Getting started...');
    // Navigate to registration page
  }

  // Helper method for dynamic CSS classes
  getTimeframeClass(timeframe: string): string {
    switch (timeframe) {
      case 'Project-based':
        return 'bg-cyan-100 text-cyan-800';
      case 'Long-term':
        return 'bg-green-100 text-green-800';
      case 'Ongoing':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}
