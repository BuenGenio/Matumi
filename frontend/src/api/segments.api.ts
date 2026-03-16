import { api } from './client';

export interface Segment {
  id: number;
  name: string;
  definition: string;
  allUsers: boolean;
  siteId: number | null;
  autoArchive: boolean;
  created: string;
}

export interface CreateSegmentPayload {
  name: string;
  definition: string;
  idSite?: number;
  autoArchive?: boolean;
  enableAllUsers?: boolean;
}

interface R<T> { data: T; }

export const segmentsApi = {
  async getAll(idSite?: number): Promise<Segment[]> {
    const { data } = await api.get<R<Segment[]>>('/segments', { params: idSite ? { idSite: String(idSite) } : {} });
    return data.data;
  },
  async create(payload: CreateSegmentPayload): Promise<Segment> {
    const { data } = await api.post<R<Segment>>('/segments', payload);
    return data.data;
  },
  async update(id: number, payload: Partial<CreateSegmentPayload>): Promise<Segment> {
    const { data } = await api.put<R<Segment>>(`/segments/${id}`, payload);
    return data.data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/segments/${id}`);
  },
};
