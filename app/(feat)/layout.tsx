import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function layout({ children }: { children: React.ReactNode }) {
 return <SidebarProvider>
  <SidebarInset>
   <div className="flex min-h-0 flex-1 flex-col">{children}</div>
  </SidebarInset>
 </SidebarProvider>
}