export type BuiltInRoute =
  | 'home'
  | 'understanding'
  | 'ivf'
  | 'choosing'
  | 'costs'
  | 'assistant'
  | 'cms';

export type PageRoute = BuiltInRoute | (string & {});

export const BUILT_IN_ROUTES: BuiltInRoute[] = [
  'home',
  'understanding',
  'ivf',
  'choosing',
  'costs',
  'assistant',
  'cms',
];

export const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'understanding', label: 'Understanding' },
  { id: 'ivf', label: 'When & How of IVF' },
  { id: 'choosing', label: 'Choosing a Centre' },
  { id: 'costs', label: 'Costs & Planning' },
];
