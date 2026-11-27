import WorkflowDesignRoot from "@/modules/applications/design/workflow/design";

interface ParamsProps {
 params: Promise<{
  id: string;
  workflowId: string;
 }>
}



export default async function WorkflowDetailsPage({ params }: ParamsProps) {

 const { id, workflowId } = await params;
 return (
  <>
   <WorkflowDesignRoot appId={id} workflowId={workflowId} />
  </>
 );
}