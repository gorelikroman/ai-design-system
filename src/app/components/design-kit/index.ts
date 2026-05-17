/**
 * UI Kit Design System
 * 
 * Полная коллекция React компонентов из дизайн-системы Figma Make
 * Основано на: gorelikroman/Figma-make/tree/main/figma-make-context
 * 
 * Цветовая система: BRAND → ALIAS → MAPPED tokens
 * Responsive: Mobile-first с lg: breakpoint для desktop
 * Шрифты: Poppins (headers) + Roboto (body)
 */

// Buttons
export { MainButton } from './MainButton';
export type { MainButtonProps } from './MainButton';

export { IconButton } from './IconButton';
export type { IconButtonProps } from './IconButton';

// Form Inputs
export { MainInput } from './MainInput';
export type { MainInputProps } from './MainInput';

export { MainCheckbox } from './MainCheckbox';
export type { MainCheckboxProps } from './MainCheckbox';

export { MainRadio } from './MainRadio';
export type { MainRadioProps } from './MainRadio';

export { MainSwitcher } from './MainSwitcher';
export type { MainSwitcherProps } from './MainSwitcher';

export { MainDropdown } from './MainDropdown';
export type { MainDropdownProps } from './MainDropdown';

export { MainTabs, MainTabsContent, MainTabsList, MainTabsTrigger } from './MainTabs';
export type { MainTabsProps, MainTabsContentProps, MainTabsListProps, MainTabsTriggerProps } from './MainTabs';

// Layout & Navigation
export { MainAccordion } from './MainAccordion';
export type { MainAccordionProps } from './MainAccordion';

export { MainBreadcrumbs } from './MainBreadcrumbs';
export type { MainBreadcrumbsProps } from './MainBreadcrumbs';

// Feedback
export { MainProgressBar } from './MainProgressBar';
export type { MainProgressBarProps } from './MainProgressBar';

// Media
export { Image } from './Image';
export type { ImageProps } from './Image';
