# First room created from the extension popup

Once the host connects, the existing player tour starts at **Invite a friend**
in the catalog or player. The catalog uses a detached video placeholder, so
the host tour waits for a visible overlay and a confirmed room. It never
pauses or resumes shared playback. The solo player introduction keeps its
own video readiness checks and practice creation step.

The background matches the popup creation receipt to the sender tab, room
and owner. Guests and unrelated tabs cannot start or resume this tour.
The first displayed step sets the existing installation flags. A previously
seen solo introduction alone does not suppress the first popup host tour.
Only the current step and matching identifiers survive navigation in
extension session storage. Skip, close and completion clear the pending tour.
Practice actions keep their existing behavior.

For a repeat staging test, close the test room, remove only
`anidachi.popupHostIntroductionSeen.v1` from the staging extension's local
storage and create a fresh room from its popup. Verify the invitation step
before playback, continuation in the same tab, and no replay after dismissal.
No server migration, new permission or account reset is required.
