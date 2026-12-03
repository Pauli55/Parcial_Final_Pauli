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
        <div className='overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm'>
          <ProgramTable programs={programs} />
        </div>
      ) : (
        <div className='rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center'>
          <p className='text-base font-medium text-slate-700'>No se encontraron programas</p>
          <p className='mt-1 text-sm text-slate-500'>Prueba con otro nombre o código</p>
        </div>
      )}
      <footer className='flex flex-wrap items-center justify-between gap-3'>
        <span className='rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600'>
          {total} programas
        </span>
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
      <div className='flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h2 className='text-lg font-semibold text-slate-800'>Gestión de programas</h2>
          <p className='text-sm text-slate-500'>Busca, revisa y crea programas académicos</p>
        </div>
        <Link
          href="/programs/new"
          className='inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 active:scale-95'
        >
          <span className='text-lg leading-none'>+</span>
          Crear nuevo programa
        </Link>
      </div>

      <Suspense>
        <SearchInput placeholder='Busca por nombre o código' label='Search programs' />
      </Suspense>

      <Suspense
        fallback={
          <div className='flex items-center justify-center gap-3 rounded-xl bg-white p-10 text-slate-500 shadow-sm'>
            <span className='h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent' />
            Cargando programas...
          </div>
        }
      >
        <ProgramResults searchParams={searchParams} />
      </Suspense>
    </Section>
  )

}
