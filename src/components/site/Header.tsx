import { HeaderClient } from "@/components/site/HeaderClient";
import { getPublicNavGroups, isPublicPanelEnabled } from "@/lib/public-panels";

export async function Header() {
  const [navGroups, reservationEnabled] = await Promise.all([
    getPublicNavGroups(),
    isPublicPanelEnabled("reservation"),
  ]);

  return <HeaderClient navGroups={navGroups} reservationEnabled={reservationEnabled} />;
}
