import { AssignStudentsForm } from '@/components/programs/AssignStudentsForm'
import { getProgram } from '@/lib/program-api'
import { getStudents } from '@/lib/student-api'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

export async function generateMetadata({ params }: PageProps<"/programs/[id]">): Promise<Metadata> {
  const { id } = await params;
  const program = await getProgram(id);
  if (!program) notFound();
  return { title: program.name, description: `Programa ${program.name}` };
}

async function ProgramDetail({ params }: Pick<PageProps<"/programs/[id]">, "params">) {
  const { id } = await params;
  const program = await getProgram(id);
  if (!program) notFound();

  const programStudents = program.students ?? [];

  

  return (
    <article className='space-y-4'>
      <h1 className='text-2xl font-bold'>{program.name}</h1>
      <p>Codigo: {program.code}</p>
      <p>Creditos: {program.credits}</p>

      <section className='space-y-2'>
        <h2 className='text-xl font-bold'>Estudiantes</h2>
        {programStudents.length > 0 ? (
          <ul className='space-y-1'>
            {programStudents.map((student) => (
              <li key={student.id}>
                {student.name} — {student.email}
              </li>
            ))}
          </ul>
        ) : (
          <p className='text-slate-500'>Este programa no tiene estudiantes</p>
        )}
      </section>

    </article>
  )
}

export default function ProgramDetailPage({ params }: PageProps<"/programs/[id]">) {
  return (
    <Suspense fallback={<p>Cargando programa...</p>}>
      <ProgramDetail params={params} />
    </Suspense>
  )
}
