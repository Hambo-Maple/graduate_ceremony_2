import { http } from "./http";

export interface Activity {
  id: string;
  name: string;
  status: string;
}

export interface Participant {
  id: string;
  activityId: string;
  nickname: string;
  phone?: string;
  maskedPhone?: string;
}

export interface Prize {
  id: string;
  activityId: string;
  name: string;
  winnerCount: number;
  drawnCount: number;
}

export interface Winner {
  id: string;
  prizeName: string;
  participantId: string;
  nickname: string;
  maskedPhone: string;
  drawTime: string;
  claimStatus?: string;
  recordStatus?: string;
}

export interface BarrageMessage {
  id: string;
  nickname: string;
  content: string;
  createdAt?: string;
}

export interface AdminBarrageMessage {
  id: string;
  content: string;
  status: string;
  createdAt: string;
  participant: Participant;
}

export async function getActivities() {
  const { data } = await http.get<Activity[]>("/admin/activities");
  return data;
}

export async function createActivity(name: string) {
  const { data } = await http.post<Activity>("/admin/activities", { name });
  return data;
}

export async function updateActivity(activityId: string, payload: { name: string }) {
  const { data } = await http.put<Activity>(`/admin/activities/${activityId}`, payload);
  return data;
}

export async function updateActivityStatus(activityId: string, status: string) {
  const { data } = await http.patch<Activity>(`/admin/activities/${activityId}/status`, { status });
  return data;
}

export async function deleteActivity(activityId: string) {
  const { data } = await http.delete<{ ok: boolean }>(`/admin/activities/${activityId}`);
  return data;
}

export async function clearActivityRuntimeData(activityId: string) {
  const { data } = await http.delete<{ ok: boolean }>(`/admin/activities/${activityId}/runtime-data`);
  return data;
}

export async function getActivity(activityId: string) {
  const { data } = await http.get<Activity>(`/activities/${activityId}`);
  return data;
}

export async function getScreen(activityId: string) {
  const { data } = await http.get<{
    activity: Activity;
    participantCount: number;
    barrageCount: number;
    prizes: Prize[];
    winners: Array<{ id: string; participant: Participant; prize: Prize | null; drawTime: string }>;
    barrages: BarrageMessage[];
  }>(`/activities/${activityId}/screen`);
  return data;
}

export async function joinActivity(activityId: string, payload: { nickname: string; phone: string }) {
  const { data } = await http.post<Participant>(`/activities/${activityId}/participants`, payload);
  return data;
}

export async function sendBarrage(activityId: string, payload: { participantId: string; content: string }) {
  const { data } = await http.post(`/activities/${activityId}/barrages`, payload);
  return data;
}

export async function getBarrages(activityId: string) {
  const { data } = await http.get<AdminBarrageMessage[]>(`/admin/activities/${activityId}/barrages`);
  return data;
}

export async function createPrize(activityId: string, payload: { name: string; winnerCount: number }) {
  const { data } = await http.post<Prize>(`/admin/activities/${activityId}/prizes`, payload);
  return data;
}

export async function drawLottery(activityId: string, prizeId: string) {
  const { data } = await http.post<{ prize: Prize; winners: Winner[] }>(
    `/admin/activities/${activityId}/lottery/draw`,
    { prizeId },
  );
  return data;
}

export async function drawOne(activityId: string) {
  const { data } = await http.post<{ prize: null; winners: Winner[] }>(
    `/admin/activities/${activityId}/lottery/draw-one`,
    {},
  );
  return data;
}

export async function getWinners(activityId: string) {
  const { data } = await http.get<Winner[]>(`/admin/activities/${activityId}/winners`);
  return data;
}

export async function voidWinner(winnerId: string, allowRedraw = true) {
  const { data } = await http.patch<{ voided: boolean; redraw: null | { winners: Winner[] } }>(
    `/admin/activities/_/winners/${winnerId}/void`,
    { allowRedraw },
  );
  return data;
}
