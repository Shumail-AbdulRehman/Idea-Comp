import { useMutation, useQuery, useQueryClient, skipToken } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { eventSummarySchema, eventsListSchema } from '@pitchrank/contracts/events'
import type { CreateEventInput } from '@pitchrank/contracts/events'
import { jsonRequest, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'

export const organizerEventsPath = '/organizer/events'
const organizerEventsKey = ['organizer-events'] as const
export const eventsListKey = [...organizerEventsKey, 'list'] as const
export const eventSummaryKey = (eventId?: string) => [...organizerEventsKey, 'summary', eventId] as const

export function eventPaths(eventId: string) {
  const controlRoom = `${organizerEventsPath}/${encodeURIComponent(eventId)}`
  return {
    controlRoom,
    teams: `${controlRoom}/teams`,
    judges: `${controlRoom}/judges`,
    criteria: `${controlRoom}/criteria`,
    results: `${controlRoom}/results`,
  }
}

export const fetchEvents = (signal?: AbortSignal) => request(organizerEventsPath, eventsListSchema, { signal })
export const fetchEvent = (eventId: string, signal?: AbortSignal) => request(eventPaths(eventId).controlRoom, eventSummarySchema, { signal })

export function useEvents(enabled = true) {
  return useQuery({ queryKey: eventsListKey, queryFn: ({ signal }) => fetchEvents(signal), enabled, retry: false, ...eventRefresh })
}

export function useOrganizerEvent(enabled = true) {
  const { eventId } = useParams<'eventId'>()
  const eventsQuery = useEvents(enabled)
  const eventQuery = useQuery({
    queryKey: eventSummaryKey(eventId),
    queryFn: eventId ? ({ signal }) => fetchEvent(eventId, signal) : skipToken,
    enabled,
    retry: false,
    ...eventRefresh,
  })

  return {
    eventId,
    event: eventQuery.data,
    cachedEvent: eventQuery.data ?? eventsQuery.data?.find(event => event.id === eventId),
    currentEvent: eventsQuery.data?.find(event => event.isCurrent),
    eventQuery,
    eventsQuery,
  }
}

export function useCreateEvent(csrfToken: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateEventInput) => request(organizerEventsPath, eventSummarySchema, jsonRequest('POST', input, csrfToken)),
    onSuccess: () => client.invalidateQueries({ queryKey: organizerEventsKey }),
  })
}

export function useMakeCurrent(csrfToken: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (eventId: string) => request(`${eventPaths(eventId).controlRoom}/current`, eventSummarySchema, jsonRequest('POST', {}, csrfToken)),
    onSuccess: () => client.invalidateQueries({ queryKey: organizerEventsKey }),
  })
}
