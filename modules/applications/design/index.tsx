import WorkflowRoot from './workflow';
import TableRoot from './table';
import ApplicationHeader from './app-header';
import { Separator } from '@/components/ui/separator';
import PagesRoot from './pages';

export default function ApplicationDesignRoot({ appId }: { appId: string }) {
    return (
        <section className='w-full lg:container p-6 lg:mx-auto space-y-4'>
            <ApplicationHeader />
            <Separator />
            <PagesRoot appId={appId} />
            <Separator />
            <WorkflowRoot appId={appId} />
            <Separator />
            <TableRoot />
        </section>
    );
}