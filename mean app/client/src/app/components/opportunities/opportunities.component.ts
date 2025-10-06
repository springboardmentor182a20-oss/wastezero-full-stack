import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { OpportunityService, Opportunity } from '../../services/opportunity.service';

@Component({
  selector: 'app-opportunities',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './opportunities.component.html',
  styleUrls: ['./opportunities.component.css']
})
export class OpportunitiesComponent {
  items: Opportunity[] = [];
  selected: Opportunity | null = null;

  constructor(private router: Router, private svc: OpportunityService) {
    this.load();
  }

  load() {
    this.svc.list().subscribe((res: any) => {
      this.items = res.data || res;
    });
  }

  openCreate() {
    this.router.navigate(['/opportunities/create']);
  }

  openEdit(id?: string) {
    if (!id) return;
    this.router.navigate([`/opportunities/${id}/edit`]);
  }

  openDetails(id?: string) {
    if (!id) return;
    this.svc.get(id).subscribe((res: any) => {
      this.selected = res.data || res;
    });
  }

  closeDetails() {
    this.selected = null;
  }
}
