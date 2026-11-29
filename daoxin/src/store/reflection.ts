import { atom } from 'jotai';
import type { ReflectionEntry } from '../types/reflection';

export const reflectionsAtom = atom<ReflectionEntry[]>([]);
