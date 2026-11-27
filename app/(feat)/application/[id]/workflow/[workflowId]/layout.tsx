import React from 'react';

export default function WorkflowDesignLayout({ children }: { children: React.ReactNode }) {
 return (
  <section className='size-full p-3'>
   <main className='size-full'>
    {children}
   </main>
  </section>
 );
}