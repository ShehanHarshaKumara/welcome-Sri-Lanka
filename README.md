# Welcome Sri Lanka

## Supabase setup

1. Create a Supabase project, then open its **Connect** dialog.
2. Copy `.env.example` to `.env.local`.
3. Replace the example values with the project's URL and publishable key.
4. Import the shared client where needed:

```ts
import { supabase } from "./lib/supabase"
```

Use only a publishable (or legacy anon) key in this frontend. Never expose a
Supabase secret or service-role key. Protect browser-accessible tables with Row
Level Security policies.

## Reach Us feedback

Without Supabase configuration, the form saves and displays feedback in the
current browser. To share feedback across visitors, apply the
[`traveller_feedback` migration](supabase/migrations/20261118000000_create_traveller_feedback.sql)
to your Supabase project and configure the two frontend variables above before
building the site. Feedback submitted in shared mode appears publicly on the page.

## Reach Us email delivery

The journey form calls the public "send-journey-note" Supabase Edge Function and
sends enquiries to info.lankaravanatours@gmail.com. The visitor's email address
is set as the reply-to address.

1. Configure the frontend Supabase variables above.
2. In the same project's Edge Function secrets, set "RESEND_API_KEY" and
   "JOURNEY_NOTE_FROM". The sender address must belong to a domain verified in
   Resend. Keep both settings on the server.
3. Deploy with "supabase functions deploy send-journey-note --project-ref YOUR_PROJECT_REF".

The Contact page shows a success popup after Resend accepts the email. If the
function is unavailable, the form retains the note and offers an email draft.
