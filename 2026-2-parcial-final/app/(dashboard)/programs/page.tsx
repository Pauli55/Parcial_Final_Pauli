import { Section } from '@/components/Section'
import { Paginator } from '@/components/Paginator'
import { SearchInput } from '@/components/SearchInput'
import { ProgramTable } from '@/components/programs/ProgramTable'
import { getPrograms } from '@/lib/program-api'
import { filterPrograms } from '@/lib/program-list'
import { paginate } from '@/lib/student-list'
import Link from 'next/link'
import { Suspense } from 'react'

const PAGE_SIZE = 6;

async function ProgramResults({ searchParams }: Pick<PageProps<"/programs">, "searchParams">) {
  const { q, page } = await searchParams;
  const term = typeof q === "string" ? q : "";

  const programList = await getPrograms();
  const filtered = filterPrograms(programList, term);
  const { students: programs, current, totalPages, total } =
    paginate(filtered, Number(page) || 1, PAGE_SIZE);

  return (
    <>
      {programs.length > 0 ? (
        <ProgramTable programs={programs} />
      ) : (
        <p className='rounded-lg bg-white p-6 text-center text-slate-500'>
          No se encontraron programas
        </p>
      )}
      <footer className='flex flex-wrap items-center justify-between gap-3'>
        <p className='text-sm text-slate-500'>{total} programas</p>
        <Paginator
          basePath='/programs'
          page={current}
          totalPages={totalPages}
          params={term ? { q: term } : {}}
        />
      </footer>
    </>
  )
}
// TODO Reto 1: lista de programas con busqueda (?q=) y paginacion (?page=)
// Puedes reutilizar SearchInput, Paginator y paginate() de lib/student-list.ts
export default function ProgramsPage({ searchParams }: PageProps<"/programs">) {
  return (
    <Section id="programs" title="Programas">
      <Link href="/programs/new" className='text-sm text-blue-600 hover:underline'>
        + Crear Nuevo programa
      </Link>
      <Suspense>
        <SearchInput placeholder='Busca por nombre o codigo' label='Search programs' />
      </Suspense>
      <Suspense fallback={<p className='text-2xl text-gray-500'>Cargando programas...</p>}>
        <ProgramResults searchParams={searchParams} />
      </Suspense>
    </Section>
  )
}
