# Pulse Fitness Studio

A React + TypeScript + Vite + Supabase class booking website.

## Troubleshooting

### Database setup is out of date

- The booking page says **Online booking needs a database update.** when your Supabase project was created with an earlier version of the setup SQL, before the booking rules (database-checked class requests and the business time zone).
- The Full Setup SQL is for a new, empty project; on an existing project it stops at the first table that already exists.
- **Site not live yet:** create a new Supabase project, run the latest Full Setup SQL from the guide, and update the two environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- **Live site with real bookings:** don't delete anything; contact Profit Studio support at https://profitstudio.app/support for help updating the existing database.
