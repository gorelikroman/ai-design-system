import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';

import { cn } from '../ui/utils';

export interface MainTabsProps extends React.ComponentProps<typeof TabsPrimitive.Root> {}
export interface MainTabsListProps extends React.ComponentProps<typeof TabsPrimitive.List> {}
export interface MainTabsTriggerProps extends React.ComponentProps<typeof TabsPrimitive.Trigger> {}
export interface MainTabsContentProps extends React.ComponentProps<typeof TabsPrimitive.Content> {}

const tabsStyles = `
  .doktorabc-main-tabs-root {
    display: flex;
    flex-direction: column;
    gap: var(--size-gap-16);
    width: 100%;
  }

  .doktorabc-main-tabs-list {
    display: inline-flex;
    align-items: center;
    width: 100%;
    min-height: var(--size-gap-60);
    padding: var(--size-gap-4);
    border-radius: var(--size-radius-l);
    background: var(--mapped-surface-card);
  }

  .doktorabc-main-tabs-trigger {
    display: inline-flex;
    flex: 1 0 0;
    align-items: center;
    justify-content: center;
    min-width: 0;
    min-height: var(--size-gap-52);
    padding: var(--size-gap-16);
    border-radius: var(--size-radius-m);
    border: none;
    background: transparent;
    color: var(--mapped-text-tertiary);
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
    font-family: var(--typo-title-xs-regular-family);
    font-size: var(--typo-title-xs-regular-size);
    font-weight: var(--typo-title-xs-regular-weight);
    line-height: var(--typo-title-xs-regular-line);
    letter-spacing: var(--typo-title-xs-regular-track);
    white-space: nowrap;
  }

  .doktorabc-main-tabs-trigger:hover {
    color: var(--mapped-text-primary);
  }

  .doktorabc-main-tabs-trigger[data-state='active'] {
    color: var(--mapped-text-on-primary);
    background-image: linear-gradient(to right, var(--alias-primary-400), var(--alias-secondary-400));
    font-family: var(--typo-title-xs-medium-family);
    font-size: var(--typo-title-xs-medium-size);
    font-weight: var(--typo-title-xs-medium-weight);
    line-height: var(--typo-title-xs-medium-line);
    letter-spacing: var(--typo-title-xs-medium-track);
  }

  .doktorabc-main-tabs-trigger:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px var(--mapped-border-focus);
  }

  .doktorabc-main-tabs-trigger[data-disabled] {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .doktorabc-main-tabs-content {
    width: 100%;
    outline: none;
  }

  .doktorabc-main-tabs-content:focus-visible {
    outline: none;
  }

  @media (min-width: 768px) {
    .doktorabc-main-tabs-trigger {
      min-height: var(--size-gap-52);
    }
  }
`;

export const MainTabs: React.FC<MainTabsProps> = ({ className = '', ...props }) => {
  return (
    <>
      <style>{tabsStyles}</style>
      <TabsPrimitive.Root className={cn('doktorabc-main-tabs-root', className)} {...props} />
    </>
  );
};

export const MainTabsList: React.FC<MainTabsListProps> = ({ className = '', ...props }) => {
  return <TabsPrimitive.List className={cn('doktorabc-main-tabs-list', className)} {...props} />;
};

export const MainTabsTrigger: React.FC<MainTabsTriggerProps> = ({ className = '', ...props }) => {
  return <TabsPrimitive.Trigger className={cn('doktorabc-main-tabs-trigger', className)} {...props} />;
};

export const MainTabsContent: React.FC<MainTabsContentProps> = ({ className = '', ...props }) => {
  return <TabsPrimitive.Content className={cn('doktorabc-main-tabs-content', className)} {...props} />;
};
