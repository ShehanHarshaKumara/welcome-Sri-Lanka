# Welcome Sri Lanka

Welcome Sri Lanka is the travel website for Lanka Ravana Tours. Explore destinations, compare tour packages, browse island experiences and photo galleries, or send an enquiry to plan a trip.

[Visit the live website](https://welcome-sri-lanka.vercel.app/)

## Website screenshots

Each JPG shows the laptop and mobile layouts side by side. The previews use 1440 × 900 px laptop and 390 × 844 px mobile viewports.

![Welcome Sri Lanka home page on laptop and mobile](Sri%20Lanka%20Website%20Images/Pages/home.jpg)

| Page | First screen | Full page | Individual sections |
| --- | --- | --- | --- |
| Home | [Preview](Sri%20Lanka%20Website%20Images/Pages/home.jpg) | [Full page](Sri%20Lanka%20Website%20Images/Full%20Pages/home.jpg) | [Sections](Sri%20Lanka%20Website%20Images/Sections/home) |
| Destinations | [Preview](Sri%20Lanka%20Website%20Images/Pages/destinations.jpg) | [Full page](Sri%20Lanka%20Website%20Images/Full%20Pages/destinations.jpg) | [Sections](Sri%20Lanka%20Website%20Images/Sections/destinations) |
| Tours | [Preview](Sri%20Lanka%20Website%20Images/Pages/tours.jpg) | [Full page](Sri%20Lanka%20Website%20Images/Full%20Pages/tours.jpg) | [Sections](Sri%20Lanka%20Website%20Images/Sections/tours) |
| Experiences | [Preview](Sri%20Lanka%20Website%20Images/Pages/experiences.jpg) | [Full page](Sri%20Lanka%20Website%20Images/Full%20Pages/experiences.jpg) | [Sections](Sri%20Lanka%20Website%20Images/Sections/experiences) |
| Gallery | [Preview](Sri%20Lanka%20Website%20Images/Pages/gallery.jpg) | [Full page](Sri%20Lanka%20Website%20Images/Full%20Pages/gallery.jpg) | [Sections](Sri%20Lanka%20Website%20Images/Sections/gallery) |
| Reach Us | [Preview](Sri%20Lanka%20Website%20Images/Pages/reach-us.jpg) | [Full page](Sri%20Lanka%20Website%20Images/Full%20Pages/reach-us.jpg) | [Sections](Sri%20Lanka%20Website%20Images/Sections/reach-us) |

The 32 destination guides also have [page previews](Sri%20Lanka%20Website%20Images/Destination%20Guides/Pages) and [individual section images](Sri%20Lanka%20Website%20Images/Destination%20Guides/Sections).

## Run locally

The frontend uses React, TypeScript, Vite, and Tailwind CSS. From a local clone, install dependencies and start Vite. The development server uses port `8443` by default.

```sh
npm ci
npm run dev
```

Use `npm run build` to generate the production site in `dist/`.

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
