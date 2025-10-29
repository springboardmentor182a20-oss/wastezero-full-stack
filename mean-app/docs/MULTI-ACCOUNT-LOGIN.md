# 🔐 Multi-Account Login Guide

## The Problem

You're trying to login as **both Volunteer and NGO in the same browser**, but the accounts keep switching. 

**Why?** The app uses **localStorage** which is **shared across all tabs** in the same browser. When you login with a second account, it overwrites the first account's data.

---

## ✅ **Solutions** (Choose One)

### **Option 1: Use Incognito/Private Window** ⭐ EASIEST

1. **Normal Window**: Login as **Volunteer**
2. **Incognito Window** (Ctrl+Shift+N): Login as **NGO**

Each window has separate storage, so both accounts work simultaneously!

---

### **Option 2: Use Different Browsers**

- **Chrome**: Login as **Volunteer**
- **Edge/Firefox**: Login as **NGO**

Each browser has its own storage.

---

### **Option 3: Use Browser Profiles**

**Chrome:**
1. Click your profile icon (top right)
2. Click "Add" → Create "Volunteer Profile"
3. Create another profile for "NGO"
4. Each profile has separate storage

**Edge:** Similar process in Settings → Profiles

---

### **Option 4: Enable Multi-Account Mode** (Developer)

Enable `sessionStorage` mode to allow multiple accounts in different tabs:

1. Open `storage.service.ts`
2. Change `USE_SESSION_STORAGE = true`
3. Restart your app

```typescript
// In: client/src/app/shared/services/storage.service.ts
private USE_SESSION_STORAGE = true; // Change from false to true
```

**Benefits:**
- ✅ Each tab can have a different user
- ✅ Tab 1: Volunteer, Tab 2: NGO
- ✅ No more account switching issues

**Drawbacks:**
- ❌ Session cleared when tab closes
- ❌ Not persisted like localStorage

---

## 🎯 Recommended Solution

**For Development/Testing:**
- Use **Incognito Window** (Option 1) - Quick and easy!

**For Production:**
- Keep current localStorage mode (users typically use one account)
- Or implement full multi-account support with account switcher UI

---

## 📊 Storage Mode Comparison

| Mode | Storage Type | Scope | Persist After Close | Multi-Account |
|------|-------------|-------|---------------------|---------------|
| **LOCAL** (default) | localStorage | All tabs | ✅ Yes | ❌ No |
| **SESSION** | sessionStorage | Per tab | ❌ No | ✅ Yes |

---

## 🔧 Technical Details

### What We Fixed:

1. **Storage Service** - Abstracted storage logic, supports both localStorage and sessionStorage
2. **Storage Event Listener** - Detects when another tab changes the logged-in user
3. **Login Warning** - Shows alert if you're already logged in
4. **Storage Info Banner** - Displays current storage mode and tips on login page

### Files Modified:

```
client/src/app/
├── shared/
│   ├── services/
│   │   └── storage.service.ts (NEW)
│   └── components/
│       └── storage-info/ (NEW)
│           ├── storage-info.component.ts
│           ├── storage-info.component.html
│           └── storage-info.component.scss
├── features/
│   ├── auth/
│   │   ├── login/
│   │   │   └── login.component.ts (UPDATED)
│   │   └── auth.module.ts (UPDATED)
│   └── dashboard/
│       └── dashboard.component.ts (UPDATED)
```

---

## 🧪 How to Test

### Test Scenario 1: Incognito Window
1. **Normal Window** → Login as volunteer@test.com
2. **Incognito Window** (Ctrl+Shift+N) → Login as ngo@test.com
3. Switch between windows → Both should work independently! ✅

### Test Scenario 2: Same Window/Tab
1. Login as volunteer@test.com
2. Try to login again → You'll see a warning
3. Click OK → Logs out volunteer and logs in new account

### Test Scenario 3: Multi-Tab (SESSION mode)
1. Enable `USE_SESSION_STORAGE = true` in storage.service.ts
2. **Tab 1** → Login as volunteer@test.com
3. **Tab 2** → Login as ngo@test.com
4. Both tabs have different users! ✅

---

## 💡 Pro Tips

1. **For Quick Testing**: Use Incognito window - no setup needed!
2. **For Development**: Enable SESSION mode to test both roles quickly
3. **For Production**: Keep LOCAL mode - users rarely need multiple accounts
4. **Clear Cache**: If you see weird behavior, clear browser storage:
   - F12 → Application → Storage → Clear site data

---

## 🐛 Troubleshooting

### Issue: "Account keeps switching"
**Solution:** You're logging in twice in same browser. Use Incognito window for second account.

### Issue: "Logged out unexpectedly"
**Solution:** You logged out in another tab. Storage event detected it and logged you out everywhere.

### Issue: "Can't see new account data"
**Solution:** Clear browser cache or hard reload (Ctrl+Shift+R).

---

## 📚 Additional Resources

- [localStorage vs sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [Storage Events](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event)
- [Chrome Profiles Guide](https://support.google.com/chrome/answer/2364824)

---

**Created:** October 2025  
**Version:** 1.0  
**Status:** Production Ready ✅
