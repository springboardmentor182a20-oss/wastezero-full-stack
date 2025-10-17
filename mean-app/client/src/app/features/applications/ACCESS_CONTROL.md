# 🔐 Access Control & User Flows

## ✅ **WHO CAN ACCESS WHAT**

### **NGO Users**
- ✅ `/applications` - View and manage applications
- ✅ `/opportunities` - Create, edit, delete opportunities
- ✅ `/dashboard` - View NGO dashboard (metrics, applications)
- ✅ Accept/Reject applications
- ✅ Message volunteers

### **Volunteer Users**
- ❌ `/applications` - **CANNOT ACCESS** (redirected to dashboard)
- ✅ `/opportunities` - Browse and apply to opportunities
- ✅ `/dashboard` - View their application status, profile
- ✅ Apply to opportunities
- ✅ View their own application history in dashboard

---

## 🔄 **Complete User Flows**

### **Volunteer Journey:**

```
1. Register/Login
   ↓
2. Browse Opportunities (/opportunities)
   ↓
3. Click "Apply" button on an opportunity card
   ↓
4. Application created (status: pending)
   ↓
5. View Dashboard (/dashboard)
   ↓
6. See application status:
   - Pending (waiting for NGO review)
   - Accepted (NGO approved)
   - Rejected (NGO declined)
```

### **NGO Journey:**

```
1. Register/Login as NGO
   ↓
2. Create Opportunity (/opportunities/create)
   ↓
3. Volunteers apply to the opportunity
   ↓
4. View Applications (/applications)
   ↓
5. Review applicants (see volunteer profiles, skills)
   ↓
6. Decision:
   - Accept → Volunteer can participate
   - Reject → Volunteer is declined
   ↓
7. Send message to volunteer (optional)
```

---

## 🚫 **Access Control Implementation**

### **Route Guard: `NgoGuard`**

Protects `/applications` route to ensure only NGOs can access.

**What it does:**
1. Checks if user is logged in
2. Checks if user role is "ngo"
3. If not NGO → Redirects to `/dashboard` with alert
4. If not logged in → Redirects to `/auth/login`

**Applied to:**
```typescript
{
  path: 'applications',
  component: ApplicationsComponent,
  canActivate: [NgoGuard] // 🔒 Protected route
}
```

---

## 📱 **Where Volunteers View Their Applications**

Volunteers **should NOT** go to `/applications`. Instead:

### **Option 1: Dashboard (Recommended)**
```
Route: /dashboard
Shows:
  - Application history
  - Current status of each application
  - Opportunity details
  - NGO contact info
```

### **Option 2: Opportunities Page**
```
Route: /opportunities
Shows:
  - "Applied" badge on opportunities they already applied to
  - Application status (if applicable)
```

---

## 🎯 **Where to Apply to Opportunities**

Volunteers apply **from the Opportunities page**, not the Applications page.

### **Opportunities Page Features:**

```html
<!-- Each opportunity card has an "Apply" button -->

<div class="opportunity-card">
  <h3>{{ opportunity.title }}</h3>
  <p>{{ opportunity.description }}</p>
  
  <!-- If not applied yet -->
  <button *ngIf="!hasApplied" (click)="apply(opportunity._id)">
    Apply Now
  </button>
  
  <!-- If already applied -->
  <span *ngIf="hasApplied" class="applied-badge">
    Applied ✓ ({{ applicationStatus }})
  </span>
</div>
```

---

## 🔑 **Key Points**

### ✅ **DO:**
- NGOs manage applications from `/applications`
- Volunteers apply from `/opportunities`
- Volunteers check status in `/dashboard`
- Use route guards for security

### ❌ **DON'T:**
- Let volunteers access `/applications` page
- Show "Apply" button to NGOs
- Show "Accept/Reject" buttons to volunteers
- Allow volunteers to change application status

---

## 🧪 **Testing Access Control**

### **Test 1: NGO Access**
```
1. Login as NGO
2. Navigate to /applications
3. ✅ Should show applications page
4. ✅ Should show Accept/Reject buttons
```

### **Test 2: Volunteer Access**
```
1. Login as Volunteer
2. Try to navigate to /applications
3. ❌ Should show "Access Denied" alert
4. ✅ Should redirect to /dashboard
```

### **Test 3: Guest Access**
```
1. Not logged in
2. Try to navigate to /applications
3. ❌ Should show "Please login" alert
4. ✅ Should redirect to /auth/login
```

---

## 📊 **UI Differences**

### **Applications Page (NGO Only):**
```
┌─────────────────────────────────────────────┐
│ Applications                                 │
│ Manage volunteer applications               │
├─────────────────────────────────────────────┤
│ Search: [_________________]  [Filters ▼]    │
│                                              │
│ All (15) | Pending (8) | Accepted (5) | ... │
│                                              │
│ ┌─────────────────────────────────────────┐ │
│ │ Technology Skills Mentor     [Pending]  │ │
│ │ John Doe • Applied Oct 16               │ │
│ │                                         │ │
│ │ [Technology] [Patience] [Teaching]      │ │
│ │                                         │ │
│ │ [Accept] [Reject] [Message]             │ │
│ └─────────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

### **Dashboard (Volunteer View):**
```
┌─────────────────────────────────────────────┐
│ My Dashboard                                 │
│ Track your volunteer applications           │
├─────────────────────────────────────────────┤
│ My Applications (3)                         │
│                                              │
│ ┌─────────────────────────────────────────┐ │
│ │ Technology Skills Mentor     [Pending]  │ │
│ │ Applied: Oct 16, 2025                   │ │
│ │ Status: Waiting for NGO review          │ │
│ │                                         │ │
│ │ [View Details]                          │ │
│ └─────────────────────────────────────────┘ │
│                                              │
│ ┌─────────────────────────────────────────┐ │
│ │ Food Distribution           [Accepted]  │ │
│ │ Applied: Oct 10, 2025                   │ │
│ │ Status: Accepted! Start date: Oct 20    │ │
│ │                                         │ │
│ │ [Contact NGO]                           │ │
│ └─────────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

---

## 🎯 **Summary**

| Page | NGO | Volunteer |
|------|-----|-----------|
| `/applications` | ✅ Manage applications | ❌ Access Denied |
| `/opportunities` | ✅ Create/Edit | ✅ Browse/Apply |
| `/dashboard` | ✅ View metrics | ✅ View status |

**Bottom Line:**
- NGOs use `/applications` to **manage** applications
- Volunteers use `/opportunities` to **apply**
- Everyone uses `/dashboard` to **view their own data**

---

## 🔧 **Implementation Status**

✅ Route Guard created (`NgoGuard`)  
✅ Applied to `/applications` route  
✅ Component checks role on init  
✅ Redirects non-NGOs to dashboard  
✅ Shows appropriate error messages  

---

**Next Steps:**
1. Create Volunteer Dashboard to show their applications
2. Add "Apply" button to Opportunities page
3. Test both NGO and Volunteer flows
