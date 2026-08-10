import { colors } from '../theme';

// Tag colours come from the API as hex. Older rows can hold a CSS variable,
// which React Native rejects outright once an alpha suffix is appended.
export function tagColor(color?: string | null): string {
  return color && /^#[0-9a-fA-F]{6}$/.test(color) ? color : colors.brand;
}

export function tagTint(color?: string | null): string {
  return `${tagColor(color)}26`;
}
