# Applications Feature

## 📝 Overview
The Applications feature allows NGOs to manage volunteer applications for their opportunities and volunteers to track their application status.

## 🎯 Features

### For NGOs:
- ✅ View all applications for their opportunities
- ✅ Filter applications by status (All, Pending, Accepted, Rejected)
- ✅ Search volunteers by name or opportunity title
- ✅ Accept or reject applications
- ✅ Send messages to volunteers
- ✅ View volunteer skills and bio

### For Volunteers:
- ✅ View all their submitted applications
- ✅ Track application status (Pending, Accepted, Rejected)
- ✅ Filter by status
- ✅ See opportunity details

## 🚀 Usage

### Accessing the Page
Navigate to `/applications` in your Angular app:
```
http://localhost:4200/applications
```

### API Endpoints Used

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/applications/volunteer/:id` | Get applications by volunteer |
| GET | `/api/applications/opportunity/:id` | Get applications by opportunity (NGO) |
| GET | `/api/dashboard/ngo/:ngoId` | Get all applications for NGO |
| PUT | `/api/applications/:id` | Update application status |
| GET | `/api/applications/:id` | Get single application |

## 📦 Files Structure

```
features/applications/
├── applications.component.ts       # Component logic
├── applications.component.html     # Template (UI)
├── applications.component.scss     # Styles
├── applications.service.ts         # API service
├── applications.module.ts          # Module definition
└── applications-routing.module.ts  # Routing configuration
```

## 🎨 UI Components

### 1. Header
- Title: "Applications"
- Subtitle: "Manage volunteer applications for your opportunities"

### 2. Search & Filters
- **Search Bar**: Search by volunteer name or opportunity title
- **Status Filter**: Dropdown to filter by All/Pending/Accepted/Rejected
- **Reset Button**: Clear all filters

### 3. Filter Tabs
- All (with count)
- Pending (with count)
- Accepted (with count)
- Rejected (with count)

### 4. Application Cards
Each card shows:
- Opportunity title
- Volunteer name
- Applied date
- Status badge (color-coded)
- Volunteer message/bio
- Skills tags
- Action buttons (Accept/Reject/Message) for NGOs

### 5. Empty State
- Shown when no applications found
- Option to clear filters

## 🔐 Authentication

This page requires authentication. User must be logged in with a valid JWT token stored in `localStorage`.

**Required localStorage items:**
- `token`: JWT authentication token
- `user`: JSON object with `{ _id, name, email, role }`

## 💻 Code Examples

### Using the Service in Your Component

```typescript
import { ApplicationsService } from './applications.service';

constructor(private applicationsService: ApplicationsService) {}

// Get applications for a volunteer
this.applicationsService.getApplicationsByVolunteer(volunteerId).subscribe({
  next: (response) => {
    console.log('Applications:', response.data);
  },
  error: (error) => {
    console.error('Error:', error);
  }
});

// Accept an application (NGO)
this.applicationsService.updateApplicationStatus(applicationId, 'accepted').subscribe({
  next: (response) => {
    console.log('Application accepted!');
  }
});
```

### Navigating to Applications Page

```typescript
import { Router } from '@angular/router';

constructor(private router: Router) {}

goToApplications() {
  this.router.navigate(['/applications']);
}
```

## 🎨 Customization

### Colors
Edit `applications.component.scss` to customize colors:

```scss
// Primary color (Accept button, Active tabs)
$primary-color: #10b981;

// Status colors
$pending-color: #fef3c7;
$accepted-color: #d1fae5;
$rejected-color: #fee2e2;
```

### Status Badge Colors
- **Pending**: Yellow/Amber
- **Accepted**: Green
- **Rejected**: Red

## 📱 Responsive Design

The component is fully responsive:
- **Desktop** (>768px): Full layout with side-by-side elements
- **Mobile** (<768px):
  - Stacked search and filters
  - Full-width filter tabs with horizontal scroll
  - Stacked action buttons in cards

## 🔄 Data Flow

1. Component loads → Checks user role from localStorage
2. If NGO → Calls `getAllApplicationsForNGO()`
3. If Volunteer → Calls `getApplicationsByVolunteer()`
4. User filters/searches → `applyFilters()` updates displayed list
5. User accepts/rejects → Calls `updateApplicationStatus()` → Updates UI
6. User clicks message → Navigates to messages with recipient info

## 🐛 Troubleshooting

### Applications not loading
- Check if backend server is running on `http://localhost:5000`
- Verify JWT token exists in localStorage
- Check browser console for API errors
- Ensure user has correct role (NGO/Volunteer)

### Filters not working
- Check if `filteredApplications` array is being updated
- Verify `applyFilters()` is called on filter changes
- Check console for any JavaScript errors

### Accept/Reject not working
- Only NGOs can update status
- Verify NGO owns the opportunity
- Check if application ID is correct
- Check backend logs for errors

## 🧪 Testing

### Manual Testing Steps

1. **Login as NGO**
2. Navigate to `/applications`
3. Verify you see applications for your opportunities
4. Test search functionality
5. Test status filters
6. Click "Accept" on a pending application
7. Verify status changes to "Accepted"
8. Try sending a message

## 📚 Related Components

- **Dashboard**: Shows application statistics
- **Opportunities**: Where opportunities are created
- **Messages**: For communication between NGO and volunteers

## 🚀 Future Enhancements

- [ ] Bulk actions (accept/reject multiple)
- [ ] Application notes/comments
- [ ] Email notifications
- [ ] Application history/timeline
- [ ] Export applications to CSV
- [ ] Advanced filtering (by date, skills, location)
- [ ] Volunteer profile preview modal
- [ ] Application analytics

## 📞 Support

If you encounter any issues:
1. Check the browser console for errors
2. Verify API endpoints in Swagger: `http://localhost:5000/api-docs`
3. Check backend logs
4. Review this README

---

**Happy Coding! 🎉**
