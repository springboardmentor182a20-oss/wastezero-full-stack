import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OpportunityService, Opportunity } from '../../services/opportunity.service';

@Component({
  selector: 'app-edit-opportunity',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-opportunity.component.html',
  styleUrls: ['./edit-opportunity.component.css']
})
export class EditOpportunityComponent {
  id = '';
  item: Opportunity | null = null;
  // use injected service

  title = '';
  description = '';
  requiredSkills = '';
  location = '';
  duration = '';
  status = '';

  constructor(private route: ActivatedRoute, private router: Router, private service: OpportunityService) {
    this.id = this.route.snapshot.paramMap.get('id') || '';
    this.load();
  }

  load() {
    this.service.get(this.id).subscribe((res: any) => {
      const it = res.data || res;
      if (!it) return;
      this.item = it;
      this.title = it.title;
      this.description = it.description;
      this.requiredSkills = (it.tags || []).join(', ');
      this.location = it.location;
      this.duration = it.duration;
      this.status = it.status || 'Open';
    });
  }

  save() {
    if (!this.item) return;
    const payload = {
      title: this.title,
      description: this.description,
      tags: this.requiredSkills.split(',').map((s: string) => s.trim()),
      location: this.location,
      duration: this.duration,
      status: this.status
    };
    this.service.update(this.id, payload).subscribe(() => this.router.navigate(['/opportunities']));
  }

  cancel() {
    this.router.navigate(['/opportunities']);
  }
}
