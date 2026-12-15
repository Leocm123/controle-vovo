// Funções usadas pelas telas. Chamam as Server Actions (lib/actions.ts) e
// transformam um resultado com erro numa Error, como as telas esperam.

import * as actions from "./actions";
import type { Entry, Result, Service, Settings } from "./types";

export type { Entry, Service, Settings };

async function unwrap<T>(promise: Promise<Result<T>>): Promise<T> {
  const result = await promise;
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

export const getServices = () => unwrap(actions.getServices());

export const getMonthEntries = (year: number, month: number) =>
  unwrap(actions.getMonthEntries(year, month));

export const toggleEntry = (
  serviceId: string,
  entryDate: string,
  currentlyPresent: boolean
) => unwrap(actions.toggleEntry(serviceId, entryDate, currentlyPresent));

export const getSettings = () => unwrap(actions.getSettings());

export const updateNumPeople = (numPeople: number) =>
  unwrap(actions.updateNumPeople(numPeople));

export const createService = (name: string, dailyValue: number, color: string) =>
  unwrap(actions.createService(name, dailyValue, color));

export const updateService = (
  id: string,
  name: string,
  dailyValue: number,
  color: string
) => unwrap(actions.updateService(id, name, dailyValue, color));

export const deleteService = (id: string) => unwrap(actions.deleteService(id));
