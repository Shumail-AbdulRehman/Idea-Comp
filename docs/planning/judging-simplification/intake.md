# Judging simplification intake

> use plan project  rmevan e these judge one demo  and 2 etc organizer can add a judge or rmeve them alos same for teams and alos rmeve the socker.io thingy make it http alos ofr credentails of judges just amke it email and pass make the email unique and remev this that organizer can make the jusge to resubmit the evalauton of a tem once the evalution of team is done then thereis no going bck

The previous instructions require the fixed roster during judging, all submissions before close, the supplied ten RIXON 26 criteria, a simple local setup and no Docker. Keep the existing three seats for consistency, assign seats automatically, and make the judge name optional display information. Browser refresh uses the existing HTTP queries.

> alos when adding a team there an be multiple members and each member will ahve a name, sap, email

Capture each member as a repeatable structured row. A SAP ID is text so that leading zeroes are preserved. Existing stored names retain their identity and can be completed in Setup.

> and you jusges and organizer can see the each team profle continig its memeber and etc alos rmeve the picth deck from each team just the title is good

> and alos compltetly remve the draft thingy

> alos amke sure the ui and ux is very good sue thsoe skills

Each roster links to a team profile with presentation title and member names. The organizer profile includes member contact details. No pitch deck attachment or link is used. A judge's scores remain local until submission. Existing unsubmitted records are excluded from every product read and can be replaced only by a final submission.

> alos organzier can add judges or disbale their acocunt so it doenst effect the result

Preserve the three judging assignments once judging starts. Disabling access revokes sessions and keeps submitted scores and panel size. The organizer can re-enable access so an assigned judge can complete outstanding work. Keep additions and removals in Setup to preserve roster order and ranking eligibility.

> alos rmeve the demo data for nwo after you have doen these thinsg

Use an empty event and remove the active app's demo credential and data commands. Browser tests use a separate disposable fixture database. Preserve the existing sample database outside the active app.

## Later credential decision

Judges use generated random sign-in IDs and individual passwords. Each ID starts with `PR-` followed by twelve hexadecimal digits. The organizer supplies each judge's name and initial password and receives the generated ID. Organizer sign-in continues to use email and password. Existing real judge accounts receive IDs and keep their passwords. The active local event provisions the named judges through the same credential design, with their credentials handed off privately.
