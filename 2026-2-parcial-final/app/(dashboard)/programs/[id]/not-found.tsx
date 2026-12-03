import Link from 'next/link'

// TODO Reto 2: mensaje "Programa no encontrado" y un link para volver a /programs
export default function ProgramNotFound() {
  return <div className='space-y-3'>
      <h1 className='text-2xl font-bold'>Programa no encontrado</h1>
      <Link href="/programs" className='text-blue-600 hover:underline'>
        Volver a programas
      </Link>
    </div>
}
