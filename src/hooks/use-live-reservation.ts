import { useEffect, useState } from "react";
import {
  findReservationRequest,
  lookupReservationRequest,
  subscribeReservationStore,
  type ReservationRequest,
} from "@/lib/reservation-request";

/**
 * Keeps a single reservation up to date: fetches the cloud copy once, then
 * re-reads it whenever a live update arrives (from this tab or another device).
 */
export function useLiveReservation(reference: string | null | undefined) {
  const [record, setRecord] = useState<ReservationRequest | null>(null);

  useEffect(() => {
    if (!reference) {
      setRecord(null);
      return;
    }
    let active = true;

    const sync = () => {
      const local = findReservationRequest(reference);
      if (active && local) setRecord(local);
    };

    void lookupReservationRequest(reference).then((remote) => {
      if (active && remote) setRecord(remote);
    });
    sync();

    const unsubscribe = subscribeReservationStore(sync);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [reference]);

  return record;
}
