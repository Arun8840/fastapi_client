import WorkflowRoot from './workflow';
import TableRoot from './table';
import ApplicationHeader from './app-header';
import { Separator } from '@/components/ui/separator';
import PagesRoot from './pages';

export default function ApplicationDesignRoot({ appId }: { appId: string }) {
    return (
        <section className='p-6 space-y-4'>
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