import { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { DropdownMenu as Menu } from 'radix-ui';
import { Button } from '../packages/ui';
import { Icon } from '../packages/ui/Icon';
import './resource-skeleton-preview.css';

const motions = { shimmer: '扫光', pulse: '呼吸', wave: '波浪', still: '静止' };
const storageKey = 'hh:skelecho-motion';

function savedMotion() {
  try {
    const value = localStorage.getItem(storageKey);
    if (value && Object.hasOwn(motions, value)) return value;
  } catch { /* Storage is optional in a private preview. */ }
  return 'shimmer';
}

export default function ResourceSkeletonPreview({ pinned, onChange, zh }: {
  pinned: boolean;
  onChange: (pinned: boolean) => void;
  zh: boolean;
}) {
  const [motion, setMotion] = useState(savedMotion);
  const label = (key: string) => zh ? motions[key as keyof typeof motions] : key[0].toUpperCase() + key.slice(1);

  useLayoutEffect(() => {
    const url = new URL(location.href);
    url.searchParams.delete('silhouette');
    url.searchParams.set('skelecho', '');
    if (!pinned) url.searchParams.set('view', 'original');
    else if (url.searchParams.get('view') === 'original') url.searchParams.delete('view');
    history.replaceState(history.state, '', url.href.replace(/([?&])skelecho=(?=&|#|$)/, '$1skelecho'));
  }, [pinned]);

  useLayoutEffect(() => {
    document.documentElement.dataset.skelechoMotion = motion;
    try { localStorage.setItem(storageKey, motion); } catch { /* Keep the in-memory choice. */ }
    return () => { delete document.documentElement.dataset.skelechoMotion; };
  }, [motion]);

  return createPortal(
    <div className="skelecho-preview" role="group" aria-label={zh ? '骨架屏预览' : 'Skeleton preview'}>
      <Button variant="ghost" aria-pressed={!pinned} onClick={() => onChange(false)}>{zh ? '原页面' : 'Original'}</Button>
      <Button variant="ghost" aria-pressed={pinned} onClick={() => onChange(true)}>SkelEcho</Button>
      <span aria-hidden="true" />
      <Menu.Root modal={false}>
        <Menu.Trigger asChild>
          <Button variant="ghost">{label(motion)}<Icon name="down" /></Button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content className="skelecho-menu" side="top" align="end" sideOffset={8} loop
            onFocusCapture={event => {
              if (event.target !== event.currentTarget) return;
              event.preventDefault();
              event.currentTarget.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
            }}
            onKeyDownCapture={event => {
              // Let Tab move focus outside this non-modal menu and dismiss it.
              if (event.key === 'Tab') event.stopPropagation();
            }}>
            <Menu.RadioGroup value={motion} onValueChange={setMotion}>
              {Object.keys(motions).map(key => (
                <Menu.RadioItem key={key} value={key}>
                  {label(key)}<Menu.ItemIndicator><Icon name="check" /></Menu.ItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </div>,
    document.body,
  );
}
