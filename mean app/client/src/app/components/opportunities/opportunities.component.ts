import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { OpportunityService, Opportunity } from '../../services/opportunity.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-opportunities',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './opportunities.component.html',
  styleUrls: ['./opportunities.component.css']
})
export class OpportunitiesComponent implements OnDestroy {
  items: Opportunity[] = [];
  selected: Opportunity | null = null;
  private routerSub: Subscription | null = null;

  constructor(private router: Router, private svc: OpportunityService) {
    this.load();

    // Reload list whenever we navigate back to the opportunities list
    this.routerSub = this.router.events.subscribe(evt => {
      if (evt instanceof NavigationEnd) {
        const url = evt.urlAfterRedirects || evt.url;
        if (url && url.startsWith('/opportunities')) {
          this.load();
        }
      }
    });
  }

  load() {
    this.svc.list().subscribe((res: any) => {
      this.items = res.data || res;
    });
  }

  openCreate() {
    // Navigate to the create form page
    this.router.navigate(['/opportunities/create']);
  }

  openEdit(id?: string) {
    if (!id) return;
    this.router.navigate([`/opportunities/${id}/edit`]);
  }

  deleteOpportunity(id?: string) {
    if (!id) return;
    const ok = confirm('Are you sure you want to delete this opportunity?');
    if (!ok) return;
    this.svc.delete(id).subscribe({
      next: () => {
        // remove from local list
        this.items = this.items.filter(i => (i._id || i.id) !== id && i.id !== id);
      },
      error: (err) => {
        console.error('Delete failed', err);
        alert('Failed to delete opportunity');
      }
    });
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

  ngOnDestroy(): void {
    if (this.routerSub) {
      this.routerSub.unsubscribe();
      this.routerSub = null;
    }
  }
}
