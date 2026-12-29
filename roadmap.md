## Direct synchronous enrollment
- [x] Add authenticated synchronous Direct endpoint with normalized optional email and phone, free-course guards and existing lifecycle reuse
- [x] Protect concurrent/repeated requests with service-only enrollment claims and reuse the saved activation link
- [x] Verify 15 policy/handler tests and deployed existing-enrollment HTTP response (2.45s), replay (0.39s), paid-course/input/auth rejection, saved response readback and unchanged enrollment count; document real endpoint
- [ ] Verify new registration and two-message Instagram delivery through the published Direct flow (requires configuring its endpoint/shared secret and a consenting Instagram test account; existing-enrollment HTTP flow verified without sending messages)

## Public page section alignment
- [x] Unify section widths and side gutters across home, course catalog, founder and public content pages without changing application screens
- [x] Remove doubled container spacing and align the hero, gallery, ecosystem and Iran banners
- [x] Verify 27 public pages at mobile, tablet and desktop widths (81 combinations), aligned container edges and no horizontal overflow; home founder/gallery/Iran edges match exactly and course filtering changes 12 cards to 7 free cards

## Checkout, Black Friday and course covers
- [x] Make the online payment button readable in dark mode
- [x] Show Black Friday installment pricing only when the course and gateway are eligible; five policy tests pass and unauthorized Rafiei Pay requests are rejected without records
- [x] Replace the Iran, Boundless Start and Smart Pack covers and correct focal positioning across course cards
- [x] Verify checkout, Black Friday and course cards in mobile dark mode; new covers load and disabled-course cash pricing is visible

## Enrollment SMS
- [x] Send a real approved-template test to the consenting mobile; Kavenegar accepted activation message 1740703834 and its delivery record saved successfully
- [x] Enable all three messages for all 15 courses, only for new successful registrations; per-course controls retained; hourly reminders, activation 60 minutes and course start 720 minutes (12 hours)
- [x] Connect the three approved Kavenegar patterns with payment, activation and course-start guards; 14 tests pass including delivery dedupe, provider rejection and fresh activation stop
- [x] Implement 24-hour single-use short course login at l.rafiei.co/s/:code; browser verified saved test enrollment/session redirects to Boundless Taste and mobile replay is rejected; test records removed
- [ ] Verify signed-in course editor controls (external Supabase cannot mint the current user's admin session)
- [ ] Verify published l.rafiei.co short route after publishing the website changes (preview course login verified)

## Hub shared authentication
- [x] Repair verified Hub linking blocked by an unconfirmed phone-only duplicate; preserve both accounts' histories; seven rollback checks pass
- [ ] Confirm live account.link and me.enrollments for source user 3 after a fresh Hub login (previous five-minute link authorization expired)
- [x] Implement and verify read-only account.resolve, identity_sync capability, and idempotent verified account.link
- [x] Add server-only password/OTP authentication, atomic single-use exchange and proof-bound account linking at the unchanged Hub endpoint; no implicit account creation or merging
- [x] Verify hosted HTTP password/exchange/link, concurrent OTP/ticket consumption, replay/expiry, five attempts, hourly sends/resend gap, independent abuse limits and scoped nonempty saved ticket history; advertise only tested methods
- [x] Complete real email OTP round trip: Gmail sent, user provided fresh code securely, existing account exchanged successfully, OTP/ticket replays both rejected; email_otp true and temporary test code secret deleted
- [ ] Verify real SMS OTP delivery/receipt (requires a consenting Iranian mobile; keep sms_otp false)
- [ ] Verify actual user's full historical records after their real Hub identity is linked (requires successful email proof and real Hub identity; QA history verified, real account never linked to invented Hub ID)

## Kavehnegar login documentation
- [x] Write and validate a reusable Persian Kavehnegar OTP login guide for Rafiei Hub services, covering provider setup, shared API contracts, secure verification, account linking, sessions, errors and acceptance tests

## Rafiei Hub API
- [x] Confirm exact response shapes from Hub docs/hub-api/README.md; user supplied matching contract permitting edge-function transport
- [x] Securely request HUB_SHARED_SECRET
- [x] Implement authenticated user mapping, all 14 action adapters and existing activity/analytics logging
- [x] Deploy contract-approved hub-api edge-function transport; document optional academy-domain routing (static hosting cannot provide server routes)
- [x] Verify all 40 saved tests: shared-secret rejection, identity conflict rejection, free enrollment, complete/uncomplete progress, ticket delivery, payment-link creation and real Esanj scoring with saved result readback; current preview build is clean
- [ ] Enable Esanj tests whose provider JSON omits readable question/option text (requires provider content access; -2 currently returns blank titles/null labels)

## Rafiei Pay reconciliation
- [x] Diagnose approved gateway payments that remain pending in enrollments: confirmed real verified provider payments stored as failed and no Rafiei Pay monitor
- [x] Repair trusted verification, callback selection and recovery using the existing verification flow; pending/outage responses never mark enrollments failed, saved provider reference cannot be replaced by client input
- [x] 8 payment tests and 3 callback tests pass; 171 provider references checked, 14 confirmed enrollments recovered; real callback UI shows success, uses Rafiei Pay rather than direct Zibal, and has no runtime errors
- [ ] Reconcile 113 legacy pending/failed registrations lacking any stored provider payment ID (requires provider evidence/payment identifiers; none in request logs)
- [x] Confirm Rafiei Pay callback domain: user chose academy.rafiei.co; current callbacks stay unchanged

## Bot menu cleanup
- [x] Add default-off form visibility control and filter bot form menus; all 9 existing forms remain unselected
- [x] Share public inline menus and move privileged actions to persistent keyboards
- [x] 31 tests pass; both webhooks deployed; real Telegram start updates the 5-row privileged keyboard and admin button webhook accepts the request (Bale live UI and authenticated form editor not visually verified)

## Telegram enrollment reports
- [x] Default to numeric list with list/chart switcher and chronological line chart; 6 tests pass, real monthly list/line totals both 1223, component verified at desktop and 430px mobile (full authenticated admin page unavailable)
- [x] Add course enrollment bar chart using accurate counts; verify the component with real day/month data at desktop/mobile widths (full authenticated admin page unavailable)
- [x] Simplify Telegram/admin reports to nonzero courses plus a small zero summary; 24 tests pass and deployed Telegram delivery confirms 36 total, 2 listed courses and 13 zero courses
- [x] Verify report counts against dashboard enrollment records in fixed intervals: hour 1, week 350, day 36 (30 Boundless Taste + 6 Iran class); no mismatch reproduced
- [x] User confirmed the count discrepancy is resolved
- [x] Remove dashboard's 1000-row cap, prevent stale/partial counts, and verify 22 tests plus identical live monthly totals: dashboard loader 1223, exact count 1223, database per-course sum 1223, delivered Telegram report 1223
- [x] Add a persistent report button independent of account linking; 19 tests passed, deployed webhook accepted button/period selection, and buttons delivered to three authorized accounts
- [ ] Deliver the button to 1222139555 after that recipient starts the bot (Telegram currently returns chat not found; automatic button setup on start is implemented)
- [x] Add per-course registration reports for one hour, day, week, 30 days and custom Tehran date ranges
- [x] Grant report management to 100554898 and read-only access to 1222139555 plus existing admin and manager accounts linked to Telegram
- [x] Verify 16 tests, access grants, unsigned request rejection and real delivery of all 15 courses with totals matching the database

## Instagram direct enrollment
- [x] Add optional Instagram activation followups to the existing scheduler and course editor; eight fixture tests pass for ownership, activation stop and provider rejection; existing claims and delivery logs reused
- [ ] Verify real Instagram followup delivery and signed-in course editor (requires an authorized admin preview session and a consenting test Instagram conversation; sandbox admin page denies access)
- [x] Make email optional for trusted free-course direct enrollment, keep website validation unchanged, store missing email as null and skip recipient email delivery; 17 targeted tests pass
- [x] Connect form 10424 on Instagram account 210093 to the existing free Boundless Taste enrollment flow, preserving form 9808
- [x] Repair sparse form response enrichment: real response 4368140 verified under page 210093/form 10424 and conversation 6382167437 owner rez.raf
- [x] Real form created completed enrollment a0326dfe-6d7b-4715-83dd-63adfcd58a3f with null email; initial delivery failed, existing activation manually sent with documented JSON and read back as message 7393482235; event marked completed to stop duplicates
- [x] Repair shared reply transport to documented JSON and use the same activation's short bot deep link for long prefilled URLs; 17 tests pass (a second fresh automatic form completion has not been exercised)
- [x] Build authenticated NovinHub event receiver and durable processing with retries active only while pending
- [x] Add course/form/keyword rules and delivery history to Social CRM settings
- [x] Reuse course enrollment, access, email and bot activation flows for free courses; paid courses remain payment-gated
- [x] Verify six rule tests, authenticated event acceptance, duplicate handling, queue drain and editor rendering with sample data
- [x] Verify live NovinHub webhook reception; message events reach the existing queue

## Call center completion
- [x] Verify real incoming webhook delivery: 12 processed provider events across all five event types
- [ ] Verify provider API connection (real report and sync requests return provider HTTP 500)
- [x] Repair scheduler authentication and bounded background processing; observed completed recording/follow-up/attribution jobs and correctly recorded provider sync failure
- [x] Finish capture-only routing settings, safe simulator and captured-request viewer
- [x] Add call reporting with correct question date defaults, webhook-only live status and paginated customer history
- [x] Repair agent outcomes, Tehran follow-up dates, sync messages and banner recovery; remove unauthorized automatic UI sync
- [x] Run 12 security/routing/phone/time tests, check deployed functions and confirm clean preview compilation
- [ ] Verify signed-in admin routing/outcome/follow-up UI end-to-end (external authentication has no injectable session)
- [ ] Connect read-only MCP (requires provider connection URL and credential)
- [ ] Enable production Call Control only after provider response contract and staged verification

## Boundless Smart Test V2 conversational rebuild
- [x] Correct duplicate lead cleanup and test one record per user/course without deleting enrollment history (live admin check unavailable for external authentication)
- [x] Audit complete V1 journey, content, and reusable media
- [x] Audit V2 contracts, AI flow, persistence, result, and admin
- [x] Approve implementation plan for conversational journey
- [x] Implement dynamic scenes, reactions, education, objections, commitments, diagnosis, and offer
- [x] Verify five materially different personas on mobile and desktop

## Lesson assignments
- [x] Make lesson assignments prominent directly below video in both lesson experiences
- [x] Correct Persian single-choice direction and alignment
- [x] Keep AI-reviewed assignments open, scroll to feedback, and play a notification sound

## Academy lesson accuracy
- [x] Sort course sections and lessons by their configured order
- [x] Use saved lesson progress instead of generated completion states
- [x] Keep completed lesson titles readable in dark mode

## Gamification reliability
- [x] Show the global countdown throughout the academy and LMS layouts
- [x] Resolve both numeric and Google-authenticated student identities
- [x] Recover access windows for returning completed enrollments
- [x] Retry failed delivery channels without duplicating successful messages
- [x] Verify deployed status, reminder scheduler, identity mapping, and channel retry tracking

## Enrollment activation experience
- [x] Replace alarmist activation messaging with a calm, transparent confirmation flow
- [x] Show the enrolled course's real lesson list as locked until Telegram activation

## Course gamification settings save
- [x] Redesign course editing with seven persistent panels, compact followup/activation scheduling and fixed safe-area save access; verified real course at desktop/current/mobile widths, unsaved changes survive navigation and no runtime errors or horizontal overflow; no live course settings changed during verification
- [x] Save gamification settings with the main course update button
- [x] Restore Boundless Taste gamification to enabled

## Boundless Challenge MVP
- [x] Challenge tables, backend and hourly reminder job
- [x] Admin list, builder (days/variants/rules/notifications), participants, preview and coverage check
- [x] JSON import (create/update, validation, preview, rollback), export, template and guide
- [x] Student pages /challenges and /challenges/:slug with existing assignment card inline
- [ ] Build the first 30-day Boundless Sales Challenge JSON (waiting on content)
- [x] Sync challenge onboarding fields and labels with the selected form and match the public form experience
- [x] Redesign academy (home/courses, enrollment/payment, student panel) — black/white premium glass

- [x] Messenger redesign (Telegram-like) + RTL/dark/tap-menu/input fixes
- [x] Messenger <-> Telegram two-way sync (private, support, group mentions/replies)
- [ ] Live Telegram reply round-trip test (needs a real linked account)

## Direct keyword attribution
- [x] Accept and persist optional keywords without altering enrollment or retry behavior
- [x] Add admin keyword/course report with accurate uncapped aggregates and hour/day/week/month/custom Tehran filters
- [x] Verify 14 Deno tests, rollback SQL regression (1002 requests, replay, first attribution and exclusive end), desktop/mobile fixture report, deployment and unauthenticated 403; no test data remains
- [ ] Verify a real keyword-bearing submission from Direct and the signed-in social settings page (requires the user's Direct flow and admin session; external Supabase cannot mint a preview session)

## Gmail enrollment delivery
- [x] Route enrollment email through the connected academy Gmail connector with complete MIME text/HTML alternatives
- [x] Improve the prior enrollment template for light/dark mode and include real course access, support activation, Telegram channel, license and support links when available
- [x] Verify seven focused Gmail/template tests, mobile light/dark rendering, deployed delivery to the user's test address, Gmail sent-message readback and clean preview build; Make remains unchanged
- [ ] Confirm recipient Inbox versus Spam placement from the delivered sample (requires the recipient's mailbox view)

## Free-market exchange-rate recovery
- [x] Verify NerkhAra USDT/USD and independent PriceToDay free-market USD HTTP JSON, timestamp, units and open CORS from the global sandbox; Iran-network availability cannot be verified here
- [x] Share validated fallback and persistent last-good rates across browser, hourly updater and payment FX; preserve hourly schedule with single-use private refresh tickets
- [x] Verify 12 rate/payment tests, transactional persistence/ticket regression, real scheduler HTTP 200 updating all 7 dollar courses, real checkout primary rate and independent fallback with primary blocked; no actual payment was made

## Yalda campaign
- [x] Turn the Black Friday admin section into a general campaign section with a Yalda type
- [x] Yalda top strip, course badges/price cards and /yalda landing
- [x] Yalda offers: Boundless Start 50%, Smart Pack and Iran 40%, Exchange and EatFit 50%; Boundless Network 50% (t.me/getbnbot)
- [ ] Owner publishes the site, then switches the campaign on in admin (the currently published version would show the Black Friday strip)

## Campaign card editing
- [x] Edit service title, description, URL, code, price, discount and ordering in campaign settings
- [x] Edit campaign-only course title/description/code and final price through the shared discount source, keeping checkout consistent
- [x] Verify 7 validation/price tests, fixture editor save and Yalda desktop/mobile rendering, live unauthorized write 403 and restricted DB grants; no live offers changed
- [ ] Verify a real signed-in admin save and actual payment (external Supabase cannot mint an admin session; fixture save/display and shared payment calculation verified)

## Consultation Google Calendar
- [x] Connect and verify rerafeie@gmail.com calendar ownership
- [x] Add secure idempotent calendar synchronization to Telegram and panel approval/cancellation paths using Tehran time
- [x] Verify 8 policy tests, deployed real calendar readback, repeated sync with one event, unauthorized 403 and actual time helpers under Los Angeles/Tokyo/Tehran device zones
- [ ] Verify signed-in panel approval and cancellation UI (requires an actual admin browser session; external Supabase cannot mint one here)

## Challenge penalty correction
- [x] Protect submitted/pending AI/pending coach review and on-time revision work from missed-day penalties; keep review requirements
- [x] Stop new missed days during a payment lock; reconcile lock refs and reopen paused missions with staggered deadlines after release
- [x] Repair four wrongly missed reviewed submissions, five timely revision submissions and 516 days penalised while locked; preserve genuine missed days, archive corrected locks and recalculate XP
- [x] Six policy tests and both Deno entrypoint checks pass; challenge-api and challenge-cron deployed

## Consultation sheet recovery
- [x] Sync saved consultation status to the existing sheet independently of Telegram dedupe; confirmed maps to approve
- [x] Backfill 14 missing consultations since December 22, repair 9 existing statuses; all 23 read back with no pending confirmed rows or duplicate booking IDs, staff notes preserved
- [x] Verify 12 sheet/calendar policy tests, 3 deployed endpoints, live repeat sync with zero writes and unauthorized HTTP 403; signed-in admin/browser flow requires the owner session and frontend publishing

## Consultation note visibility
- [x] Confirm Maryam Hadadi's completed consultation note exists in crm_notes with the saved booking source reference
- [x] Display the selected session's education/sales notes in both consultation details and CRM dialog, with Tehran timestamps and loading/error/empty states; preserve all saved records
- [x] Keep search results visible when the upcoming queue is empty
- [x] Five matching tests and browser fixture checks pass: search opens own note, changing session never shows the previous note, and CRM dialog displays the saved note; signed-in owner's full panel remains unverified

## Consultation sheet status and ordering
- [x] Confirmed appointments use approved; appointment date and time drive atomic whole-row sorting
- [x] Corrected existing approve cell and sorted 23 recent appointments; readback confirmed 12 approved, date/time order and retained staff notes
- [x] Ten sheet policy tests pass, including future sync and manually entered row barriers; all three function entrypoints typecheck

## Kavenegar Iran proxy
- [x] Build authenticated PHP relay and connect OTP, enrollment, Hub and shared SMS paths; 21 Deno tests and 3 PHP guard checks pass; review found no high/critical issues
- [x] Deploy eight existing edge functions and verify live send-otp 400, enrollment-sms 403 and Hub 401 without sending SMS
- [x] Relay installed on rafeie.com with shared secret and URL; live send-otp returned 200 through the relay and the owner confirmed the code arrived

## Rafiei Pay base address move
- [x] Default provider address is pay.rafiei.co; signed test payment e3e6705d created and read back from the deployed runtime (never pay it)
- [ ] Three payments created 2026-12-29 21:25-21:26 UTC exist only on the old provider server; waits on the user copying them or confirming they are abandoned
