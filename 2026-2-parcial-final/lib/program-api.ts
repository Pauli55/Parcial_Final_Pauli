import { NewProgram, Program } from "@/interfaces/program.interface";
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { api, ApiError } from "./api";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


// TODO Reto 1: getPrograms() -> GET /program, cacheado con "use cache", cacheLife y cacheTag("programs")
export async function getPrograms() {
  "use cache";
  cacheLife("minutes");
  cacheTag("programs");

  const { data } = await api.get<Program[]>("/program", { params: { limit: 1000 } });
  return data;
}

// TODO Reto 2: getProgram(id) -> GET /program/:id, cacheado con las etiquetas "programs" y `program-${id}`.
//   Debe devolver null cuando el programa no existe o el id no es valido (404 / 400)
export async function getProgram(id: string): Promise<Program | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("programs", `program-${id}`);

  if (!UUID_REGEX.test(id)) return null;

  try {
    const { data } = await api.get<Program>(`/program/${encodeURIComponent(id)}`);
    return data;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return null;
    }
    throw error;
  }
}

// TODO Reto 3: createProgram(program: NewProgram, token) -> POST /program
export async function createProgram(program: NewProgram, token: string) {
  const { data } = await api.post<Program>("/program", program, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

// TODO Reto 4: assignStudents(programId, studentIds, token) -> PATCH /program/:id/students
export async function assignStudents(programId: string, studentIds: string[], token: string) {
  const { data } = await api.patch<Program>(
    `/program/${encodeURIComponent(programId)}/students`,
    { studentIds },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
}

export type { NewProgram, Program };


export type { NewProgram, Program };
