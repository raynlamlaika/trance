import { Tabs } from "@base-ui/react/tabs";
import AdminDash from "@/features/dashboard/components/AdmineDash";
import UserDash from "@/features/dashboard/components/UserDash";
import { useAuth } from "@/features/auth/hooks/useAuth";
import LivePoolCharts from "@/features/analytics/LivePoolCharts";

const tabClass = "rounded-md px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary data-[active]:bg-primary/15 data-[active]:text-foreground";

export default function Data() {
  const { userRole, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-white">Data</h1>
      <Tabs.Root defaultValue="historique" className="flex flex-col items-start gap-6">
        <Tabs.List aria-label="Data views" className="inline-flex gap-1 rounded-lg border border-border bg-surface p-1">
          <Tabs.Tab value="historique" className={tabClass}>Historique</Tabs.Tab>
          <Tabs.Tab value="real-time" className={tabClass}>Real time</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="historique" className="w-full min-w-0">
          {userRole === "admin" ? <AdminDash /> : <UserDash />}
        </Tabs.Panel>
        <Tabs.Panel value="real-time" className="w-full min-w-0">
          <LivePoolCharts />
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
