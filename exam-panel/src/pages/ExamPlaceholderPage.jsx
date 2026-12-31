import React from 'react';
import { useLocation } from 'react-router-dom';
import { examMenuGroups } from '../menuConfig';
import { ModulePlaceholderCard } from '../components/ModulePlaceholderCard';

export function ExamPlaceholderPage() {
  const { pathname } = useLocation();
  const allItems = examMenuGroups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));
  const item = allItems.find((i) => i.path === pathname) || allItems[0];
  return <ModulePlaceholderCard item={item} />;
}
