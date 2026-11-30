import type { ComponentType } from 'react';
import type { CraftedProps } from './types';

const modules = import.meta.glob<{ default: ComponentType<CraftedProps> }>('./families/*/index.tsx');

export function familyLoader(id: string) {
  return modules['./families/' + id + '/index.tsx'];
}

export async function loadFamilyComponent(id: string): Promise<ComponentType<CraftedProps>> {
  const loader = familyLoader(id);
  if (!loader) throw new Error('Unknown crafted family: ' + id);
  const module = await loader();
  return module.default;
}

export function hasFamily(id: string) {
  return Boolean(familyLoader(id));
}
