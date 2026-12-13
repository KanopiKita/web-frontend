import { apiClient } from '@/libs/api'

import type { CreateSpeciesInput, SpeciesDto, SpeciesImageInput, UpdateSpeciesInput } from './types'

export const speciesApi = {
  list(): Promise<SpeciesDto[]> {
    return apiClient.get<SpeciesDto[]>('/species')
  },

  create(input: CreateSpeciesInput): Promise<SpeciesDto> {
    return apiClient.post<SpeciesDto, CreateSpeciesInput>('/admin/species', input)
  },

  update(id: string, input: UpdateSpeciesInput): Promise<SpeciesDto> {
    return apiClient.patch<SpeciesDto, UpdateSpeciesInput>(`/admin/species/${encodeURIComponent(id)}`, input)
  },

  remove(id: string): Promise<{ id: string; deleted: boolean; deactivated: boolean }> {
    return apiClient.delete<{ id: string; deleted: boolean; deactivated: boolean }>(
      `/admin/species/${encodeURIComponent(id)}`
    )
  }
}

export async function readSpeciesImage(file: File): Promise<SpeciesImageInput> {
  if (!['image/jpeg', 'image/png'].includes(file.type)) throw new Error('Gambar harus JPG atau PNG.')
  if (!file.size || file.size > 5 * 1024 * 1024) throw new Error('Ukuran gambar maksimal 5 MB.')

  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () =>
      typeof reader.result === 'string' ? resolve(reader.result.split(',')[1]) : reject(new Error('Gambar gagal dibaca.'))
    reader.onerror = () => reject(new Error('Gambar gagal dibaca.'))
    reader.readAsDataURL(file)
  })

  return { name: file.name, mime: file.type as SpeciesImageInput['mime'], base64 }
}
