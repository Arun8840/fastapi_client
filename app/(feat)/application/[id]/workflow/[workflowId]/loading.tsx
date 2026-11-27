import { Spinner } from '@/components/ui/spinner';
import React from 'react';

export default function WorkflowLoading() {
 return (
  <section className='size-full flex justify-center items-center'>
   <Spinner />
  </section>
 );
}