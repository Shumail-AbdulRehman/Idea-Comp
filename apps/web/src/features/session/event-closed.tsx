import { Button } from '../../shared/ui/button'
import './session.css'

export function EventClosed({ message, signOut, signOutPending, signOutError }: {
  message: string
  signOut: () => void
  signOutPending: boolean
  signOutError: boolean
}) {
  const eventStatus = /^(.*) (has ended\. Thank you for judging\.|hasn't opened yet\.|is no longer the current event\.)$/s.exec(message)
  const eventName = eventStatus?.[1]
  const ended = eventStatus?.[2]?.startsWith('has ended') ?? message.includes('has ended')

  return <main className="pr-signin pr-event-closed">
    <section className="pr-signin-event" aria-label="Event">
      <div className="pr-signin-brand">
        <span className="pr-signin-mark" aria-hidden="true"><i /><i /><i /></span>
        PitchRank
      </div>
      <div className="pr-signin-edition">
        {eventName && <p className="pr-event-closed-name">{eventName}</p>}
        <p>{ended ? 'Completed' : 'Not open yet'}</p>
      </div>
    </section>
    <section className="pr-signin-panel" aria-labelledby="pitchrank-event-status">
      <div className="pr-signin-form">
        <h1 id="pitchrank-event-status">{ended ? 'This event has ended' : "This event hasn't opened yet"}</h1>
        <p className="pr-signin-intro">{message} For a new event, the organizer gives you a new judge ID.</p>
        <Button type="button" variant="secondary" size="large" disabled={signOutPending}
          aria-busy={signOutPending || undefined} onClick={signOut}>
          Back to sign in
        </Button>
        {signOutError && <p className="pr-signin-error" role="alert">Could not sign out. Please try again.</p>}
      </div>
    </section>
  </main>
}
