export interface InjectionSiteOption {
  value: string;
  label: string;
}

/** The 7 rotation sites (BACKLOG ST-201 AC #3 / ST-204's post-dose location grid — same list, one source). */
export const INJECTION_SITES: InjectionSiteOption[] = [
  { value: 'left_thigh', label: 'Left thigh' },
  { value: 'right_thigh', label: 'Right thigh' },
  { value: 'left_abdomen', label: 'Left abdomen' },
  { value: 'right_abdomen', label: 'Right abdomen' },
  { value: 'left_arm', label: 'Left arm' },
  { value: 'right_arm', label: 'Right arm' },
  { value: 'other', label: 'Other' },
];

const SITE_IDS = INJECTION_SITES.map((site) => site.value);

export function injectionSiteLabel(value: string): string {
  return INJECTION_SITES.find((site) => site.value === value)?.label ?? value;
}

/** Cycles to the next site in rotation order, wrapping around; an unrecognized/absent current site starts the rotation over. */
export function nextInjectionSite(current: string | undefined): string {
  const index = current ? SITE_IDS.indexOf(current) : -1;
  return SITE_IDS[(index + 1) % SITE_IDS.length];
}
