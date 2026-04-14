# Supabase Configuration - Disable Email Verification

## Quick Fix for "Email Rate Limit" Error

To use the SmartLib system without email verification delays, follow these steps:

### **Step 1: Go to Supabase Dashboard**
- Visit https://app.supabase.com
- Select your project

### **Step 2: Navigate to Authentication Settings**
1. Click on **"Authentication"** in the left sidebar
2. Click on **"Providers"** 
3. Click on **"Email"** provider

### **Step 3: Disable Email Confirmation**
Look for the **"Email confirmations"** toggle and:
1. **Toggle OFF** the "Email confirmations" option
2. Click **"Save"**

### **Step 4: Optional - Allow Multiple Signups (for testing)**
1. Go back to **Authentication** → **Providers** → **Email**
2. Find the setting for **"Confirm email"** and toggle it OFF if it's still on
3. Save changes

### **Step 5: Test the Signup**
1. Return to your SmartLib app
2. Click "Sign up"
3. Fill in all required details
4. Click "Create Account"
5. You should now be able to sign up without email rate limit errors!

---

## What This Does

- **Disables email verification requirement** - Users can sign up and immediately login
- **Removes email confirmation delays** - No need to wait for verification emails
- **Eliminates rate limiting issues** - Supabase won't throttle email sends
- **Perfect for testing/development** - Users get instant access to the system

---

## For Production

If you want to keep email verification in production:
1. Contact Supabase support for rate limit increase
2. Or implement custom SMTP email service
3. Or use Auth0/Firebase for better email handling

---

## Still Getting Rate Limit Error?

If you're still seeing the error:
1. **Wait 1 hour** - Rate limits reset after 1 hour
2. Try with a **different email address**
3. Check your Supabase project's **Auth Logs** for error details (Settings → Logs)

---

Done! Your signup should work now. Let me know if you hit any other issues! 🚀
