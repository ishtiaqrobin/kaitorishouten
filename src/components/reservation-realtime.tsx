import { useEffect } from "react";
import { subscribeToReservationChanges } from "@/lib/reservation-cloud";
import { applyRemoteReservation } from "@/lib/reservation-request";
import { pushNotification } from "@/lib/notification-store";

/**
 * Keeps every open tab (on every device) in sync with reservation changes
 * saved in the cloud, and raises a notification when a status changes.
 */
export function ReservationRealtime() {
  useEffect(() => {
    const unsubscribe = subscribeToReservationChanges((record) => {
      const previous = applyRemoteReservation(record);
      const previousStatus = previous?.status ?? null;
      const status = record.status ?? "pending";
      if (previousStatus === status) return;
      if (!previous) return;
      pushNotification({
        type: "order",
        title:
          status === "cancelled"
            ? `Reservation ${record.reference} cancelled`
            : `Reservation ${record.reference} updated`,
        body:
          status === "cancelled"
            ? "This reservation was cancelled. You can create a new request at any time."
            : "The reservation details were changed. The latest version is now shown.",
      });
    });
    return unsubscribe;
  }, []);

  return null;
}
