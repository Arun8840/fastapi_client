import WorkflowRoot from './workflow';
import TableRoot from './table';
import ApplicationHeader from './app-header';
import { Separator } from '@/components/ui/separator';

export default function ApplicationDesignRoot({ appId }: { appId: string }) {
 return (
  <section className='p-6 space-y-4'>
   <ApplicationHeader />
   <Separator />
   <WorkflowRoot appId={appId} />
   <TableRoot />
  </section>
 );
}